"""
Certificate generation utility for HTTPS/SSL interception.
Creates Root CA certificate for MITM proxy.
"""

import os
import subprocess
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from datetime import datetime, timedelta
from pathlib import Path


class CertificateManager:
    """Manage CA certificate generation and management."""
    
    def __init__(self, cert_dir: str = '.mitmproxy'):
        self.cert_dir = Path(cert_dir)
        self.cert_dir.mkdir(exist_ok=True)
        self.ca_cert_path = self.cert_dir / 'mitmproxy-ca-cert.pem'
        self.ca_key_path = self.cert_dir / 'mitmproxy-ca-key.pem'
    
    def generate_ca_certificate(self):
        """
        Generate a self-signed CA certificate.
        Required for HTTPS interception.
        """
        print("[*] Generating CA Certificate...")
        
        # Generate private key
        private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048,
        )
        
        # Generate certificate
        subject = issuer = x509.Name([
            x509.NameAttribute(NameOID.COUNTRY_NAME, u"US"),
            x509.NameAttribute(NameOID.STATE_OR_PROVINCE_NAME, u"State"),
            x509.NameAttribute(NameOID.LOCALITY_NAME, u"City"),
            x509.NameAttribute(NameOID.ORGANIZATION_NAME, u"Burp Web Clone"),
            x509.NameAttribute(NameOID.COMMON_NAME, u"Burp Web Clone CA"),
        ])
        
        cert = x509.CertificateBuilder().subject_name(
            subject
        ).issuer_name(
            issuer
        ).public_key(
            private_key.public_key()
        ).serial_number(
            x509.random_serial_number()
        ).not_valid_before(
            datetime.utcnow()
        ).not_valid_after(
            datetime.utcnow() + timedelta(days=365)
        ).add_extension(
            x509.BasicConstraints(ca=True, path_length=None),
            critical=True,
        ).add_extension(
            x509.KeyUsage(
                digital_signature=True,
                content_commitment=False,
                key_encipherment=False,
                data_encipherment=False,
                key_agreement=False,
                key_cert_sign=True,
                crl_sign=True,
                encipher_only=False,
                decipher_only=False,
            ),
            critical=True,
        ).sign(private_key, hashes.SHA256())
        
        # Save certificate
        with open(self.ca_cert_path, 'wb') as f:
            f.write(cert.public_bytes(serialization.Encoding.PEM))
        
        # Save private key
        with open(self.ca_key_path, 'wb') as f:
            f.write(private_key.private_bytes(
                encoding=serialization.Encoding.PEM,
                format=serialization.PrivateFormat.TraditionalOpenSSL,
                encryption_algorithm=serialization.NoEncryption()
            ))
        
        print(f"[+] CA Certificate generated: {self.ca_cert_path}")
        print(f"[+] CA Private Key generated: {self.ca_key_path}")
        
        return self.ca_cert_path, self.ca_key_path
    
    def install_ca_certificate_windows(self):
        """
        Install CA certificate to Windows trusted root store.
        Requires administrator privileges.
        """
        import subprocess
        import ctypes
        
        # Check if running as admin
        try:
            is_admin = ctypes.windll.shell.IsUserAnAdmin()
        except:
            is_admin = False
        
        if not is_admin:
            print("[!] This requires administrator privileges.")
            print("[!] Please run PowerShell as Administrator and execute:")
            print(f'    Import-Certificate -FilePath "{self.ca_cert_path}" -CertStoreLocation "Cert:\\LocalMachine\\Root"')
            return False
        
        try:
            # Use PowerShell to import certificate
            cmd = f'Import-Certificate -FilePath "{self.ca_cert_path}" -CertStoreLocation "Cert:\\LocalMachine\\Root"'
            subprocess.run(['powershell', '-Command', cmd], check=True)
            print("[+] CA certificate installed to Windows trusted root store")
            return True
        except Exception as e:
            print(f"[-] Error installing certificate: {e}")
            print(f"[!] Manual installation: certutil -addstore -f \"Root\" \"{self.ca_cert_path}\"")
            return False
    
    def install_ca_certificate_linux(self):
        """Install CA certificate on Linux."""
        try:
            cert_dir = "/usr/local/share/ca-certificates/burp-web-clone"
            os.makedirs(cert_dir, exist_ok=True)
            
            # Copy certificate
            import shutil
            shutil.copy(self.ca_cert_path, f"{cert_dir}/burp-ca.crt")
            
            # Update certificates
            subprocess.run(["sudo", "update-ca-certificates"], check=True)
            print("[+] CA certificate installed on Linux")
            return True
        except Exception as e:
            print(f"[-] Error installing certificate: {e}")
            print(f"[!] Manual installation:")
            print(f"    sudo cp {self.ca_cert_path} /usr/local/share/ca-certificates/")
            print(f"    sudo update-ca-certificates")
            return False
    
    def install_ca_certificate_mac(self):
        """Install CA certificate on macOS."""
        try:
            # Add certificate to system keychain
            cmd = f'security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain "{self.ca_cert_path}"'
            subprocess.run(cmd, shell=True, check=True)
            print("[+] CA certificate installed on macOS")
            return True
        except Exception as e:
            print(f"[-] Error installing certificate: {e}")
            print(f"[!] Manual installation:")
            print(f"    sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain \"{self.ca_cert_path}\"")
            return False
    
    def generate_cert_info(self):
        """Display certificate information."""
        if not self.ca_cert_path.exists():
            print("[-] CA certificate not found")
            return
        
        from cryptography import x509
        
        with open(self.ca_cert_path, 'rb') as f:
            cert_data = f.read()
        
        cert = x509.load_pem_x509_certificate(cert_data)
        
        print("\n" + "=" * 60)
        print("CA Certificate Information")
        print("=" * 60)
        print(f"Subject: {cert.subject.rfc4514_string()}")
        print(f"Issuer: {cert.issuer.rfc4514_string()}")
        print(f"Not Valid Before: {cert.not_valid_before}")
        print(f"Not Valid After: {cert.not_valid_after}")
        print(f"Serial Number: {cert.serial_number}")
        print(f"Signature Algorithm: {cert.signature_algorithm_oid._name}")
        print("=" * 60 + "\n")


if __name__ == '__main__':
    import sys
    
    cert_manager = CertificateManager()
    
    if len(sys.argv) > 1:
        action = sys.argv[1]
        
        if action == 'generate':
            cert_manager.generate_ca_certificate()
            cert_manager.generate_cert_info()
        
        elif action == 'install':
            import platform
            system = platform.system()
            
            if system == 'Windows':
                cert_manager.install_ca_certificate_windows()
            elif system == 'Linux':
                cert_manager.install_ca_certificate_linux()
            elif system == 'Darwin':
                cert_manager.install_ca_certificate_mac()
        
        elif action == 'info':
            cert_manager.generate_cert_info()
    else:
        print("Certificate Management Utility")
        print("\nUsage:")
        print("  python certificates.py generate   - Generate new CA certificate")
        print("  python certificates.py install    - Install CA certificate")
        print("  python certificates.py info       - Display certificate information")
