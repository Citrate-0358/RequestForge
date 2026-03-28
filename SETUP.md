# 🔧 Advanced Setup & Configuration Guide

## Table of Contents
1. [Installation Methods](#installation-methods)
2. [Certificate Management](#certificate-management)
3. [Proxy Configuration](#proxy-configuration)
4. [Custom Configuration](#custom-configuration)
5. [Performance Tuning](#performance-tuning)
6. [Troubleshooting](#troubleshooting)
7. [Development Setup](#development-setup)

---

## Installation Methods

### Method 1: Linux/macOS with Virtual Environment

```bash
# Clone repository
git clone https://github.com/yourusername/burp-web-clone.git
cd burp-web-clone

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # or: . venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Generate certificates
python certificates.py generate

# Optional: Install system-wide (requires sudo)
python certificates.py install
```

### Method 2: Windows PowerShell

```powershell
# Clone repository
git clone https://github.com/yourusername/burp-web-clone.git
cd burp-web-clone

# Create virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Generate certificates
python certificates.py generate

# Install to Windows certificate store (requires admin)
python certificates.py install
```

### Method 3: Docker (Recommended for Production)

```bash
# Build image
docker build -t burp-web-clone:latest .

# Run container
docker run -d \
  --name burp-web-clone \
  -p 5000:5000 \
  -p 8080:8080 \
  -v burp-data:/app/.mitmproxy \
  burp-web-clone:latest

# Or use Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f burp-web-clone

# Stop
docker-compose down
```

### Method 4: Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: burp-web-clone
spec:
  replicas: 1
  selector:
    matchLabels:
      app: burp-web-clone
  template:
    metadata:
      labels:
        app: burp-web-clone
    spec:
      containers:
      - name: burp-web-clone
        image: burp-web-clone:latest
        ports:
        - containerPort: 5000
        - containerPort: 8080
        volumeMounts:
        - name: certificates
          mountPath: /app/.mitmproxy
      volumes:
      - name: certificates
        persistentVolumeClaim:
          claimName: burp-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: burp-web-clone
spec:
  type: NodePort
  ports:
  - name: web
    port: 5000
    targetPort: 5000
    nodePort: 30500
  - name: proxy
    port: 8080
    targetPort: 8080
    nodePort: 30080
  selector:
    app: burp-web-clone
```

---

## Certificate Management

### Understanding SSL/TLS Interception

The proxy works by:
1. Creating a Root CA certificate (self-signed)
2. Intercepting HTTPS connections
3. Creating dynamic certificates signed by the Root CA
4. Browser must trust the Root CA to avoid security warnings

### Generate New Certificates

```bash
# Generate with custom options
python certificates.py generate

# View certificate details
python certificates.py info
```

### Install Certificate

#### Windows
```bash
# Automatic installation (requires admin)
python certificates.py install

# Or manual PowerShell (admin required)
$cert = ".mitmproxy/mitmproxy-ca-cert.pem"
Import-Certificate -FilePath $cert -CertStoreLocation "Cert:\LocalMachine\Root"
```

#### macOS
```bash
# Automatic installation
python certificates.py install

# Or manual
sudo security add-trusted-cert -d -r trustRoot \
  -k /Library/Keychains/System.keychain \
  .mitmproxy/mitmproxy-ca-cert.pem
```

#### Linux (Ubuntu/Debian)
```bash
# Automatic installation
sudo python certificates.py install

# Or manual
sudo cp .mitmproxy/mitmproxy-ca-cert.pem /usr/local/share/ca-certificates/
sudo update-ca-certificates
```

#### Firefox Only
1. Preferences → Privacy & Security → Certificates
2. View Certificates → Authorities tab
3. Import → Select `.mitmproxy/mitmproxy-ca-cert.pem`
4. Check "Trust this CA to identify websites"

### Certificate Rotation

```bash
# Backup old certificates
mv .mitmproxy .mitmproxy.backup

# Generate new certificates
python certificates.py generate

# Install new certificates
python certificates.py install

# Restart proxy
# Kill existing processes and restart
```

---

## Proxy Configuration

### Browser Proxy Settings

#### Chrome/Chromium
```bash
# Linux
google-chrome --proxy-server="http://127.0.0.1:8080"

# macOS
open -a "Google Chrome" --args --proxy-server="http://127.0.0.1:8080"

# Windows
"C:\Program Files\Google\Chrome\Application\chrome.exe" --proxy-server="http://127.0.0.1:8080"
```

#### Firefox Programmatic Configuration
```javascript
// about:config
network.proxy.type = 1
network.proxy.http = "127.0.0.1"
network.proxy.http_port = 8080
network.proxy.ssl = "127.0.0.1"
network.proxy.ssl_port = 8080
network.proxy.no_proxies_on = ""
```

#### Environment Variable (System-wide)
```bash
# Linux/macOS
export http_proxy="http://127.0.0.1:8080"
export https_proxy="http://127.0.0.1:8080"

# Windows
set http_proxy=http://127.0.0.1:8080
set https_proxy=http://127.0.0.1:8080
```

### Python Requests with Proxy

```python
import requests

proxies = {
    'http': 'http://127.0.0.1:8080',
    'https': 'http://127.0.0.1:8080',
}

response = requests.get('https://example.com', proxies=proxies)
```

### cURL with Proxy

```bash
curl -x http://127.0.0.1:8080 https://example.com
```

### Postman Configuration
1. Preferences → Proxy
2. Enable proxy
3. Proxy Server: `127.0.0.1`
4. Port: `8080`

### Fiddler Integration
```
Fiddler → Tools → Options → Upstream Proxy
Use upstream gateway proxy: `127.0.0.1:8080`
```

---

## Custom Configuration

### Environment Variables

Create `.env` file:
```bash
# Backend settings
FLASK_ENV=production
FLASK_DEBUG=0
SECRET_KEY=your-secret-key-here

# Proxy settings
PROXY_HOST=127.0.0.1
PROXY_PORT=8080
MAX_HISTORY=1000

# WebSocket settings
SOCKETIO_PING_TIMEOUT=60
SOCKETIO_PING_INTERVAL=25
```

### Modify proxy_server.py

```python
# In BurpWebClone.__init__():

# Increase history size
self.max_history = 5000

# Exclude file types
self.filters['exclude_domains'] = [
    'analytics.google.com',
    'facebook.com',
    'twitter.com'
]

# Set Content-Type filter
self.filters['content_type'] = ['application/json', 'text/html']
```

### Modify flask_app.py

```python
# Change SECRET_KEY
app.config['SECRET_KEY'] = 'your-custom-secret-key'

# Disable CORS for security
socketio = SocketIO(app, 
                   cors_allowed_origins=[])  # No CORS

# Enable debug mode
socketio.run(app, debug=True)

# Change host/port
socketio.run(app, host='0.0.0.0', port=8000)
```

---

## Performance Tuning

### Increase Buffer Size

In `proxy_server.py`:
```python
class BurpWebClone:
    def __init__(self):
        self.max_history = 5000  # Default: 1000
        self.buffer_size = 1024 * 1024  # 1MB
```

### Optimize WebSocket

In `flask_app.py`:
```python
socketio = SocketIO(app,
                   message_queue='redis://localhost:6379',
                   async_mode='threading',
                   ping_timeout=120,
                   ping_interval=60)
```

### Use Redis for Session Management

```bash
pip install redis

# In flask_app.py
from redis import Redis
redis_client = Redis(host='localhost', port=6379)
socketio = SocketIO(app, message_queue='redis://localhost:6379')
```

### Enable Caching

```python
# In flask_app.py
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'simple'})

@app.route('/api/requests')
@cache.cached(timeout=5)
def get_requests():
    # Cached for 5 seconds
    return jsonify(proxy_addon.request_history)
```

### Database Backend (SQLite)

```python
# In flask_app.py
import sqlite3

class HistoryDB:
    def __init__(self, db_path='history.db'):
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.create_tables()
    
    def create_tables(self):
        self.conn.execute('''
            CREATE TABLE IF NOT EXISTS flows (
                id TEXT PRIMARY KEY,
                method TEXT,
                url TEXT,
                request_body TEXT,
                response_status INTEGER,
                response_body TEXT,
                timestamp DATETIME,
                duration REAL
            )
        ''')
        self.conn.commit()
    
    def insert_flow(self, flow_data):
        self.conn.execute('INSERT INTO flows VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            (flow_data['id'], flow_data['request']['method'], ...))
        self.conn.commit()

# Usage
db = HistoryDB()
```

---

## Troubleshooting

### Common Issues

#### Issue: HTTPS Connections Failing
```
Error: "unable to verify the first certificate"
```
**Solution:**
```bash
# Ensure certificate is installed
python certificates.py install

# Clear browser SSL cache and restart
# Or try in private/incognito window

# Check certificate validity
python certificates.py info
```

#### Issue: Proxy Not Intercepting
```
Requests bypass the proxy
```
**Solution:**
```bash
# Verify proxy is running
netstat -an | grep 8080

# Check browser proxy settings
# Manually set: 127.0.0.1:8080

# Check firewall
# Windows: netsh advfirewall show allprofiles
```

#### Issue: High Memory Usage
```
Proxy consuming excessive RAM
```
**Solution:**
```python
# Reduce history size in proxy_server.py
self.max_history = 500  # Reduce from 1000

# Enable periodic cleanup
>>> from proxy_server import proxy_addon
>>> proxy_addon.request_history = proxy_addon.request_history[-500:]

# Or clear in UI: Click "Clear History" button
```

#### Issue: WebSocket Connection Fails
```
"Error: WebSocket connection failed"
```
**Solution:**
```bash
# Verify Flask is running on port 5000
lsof -i :5000

# Check CORS settings
# Edit flask_app.py CORS configuration

# Test WebSocket
python -c "from flask_socketio import SocketIO; print('OK')"
```

#### Issue: Slow Performance
```
Proxy lagging, delayed responses
```
**Solution:**
```bash
# Enable async mode
# Edit socketio in flask_app.py:
socketio = SocketIO(app, async_mode='eventlet')

# Or use gevent
pip install gevent gevent-websocket

# Reduce history size
# Exclude binary MIME types
# Use Redis for message queue
```

---

## Development Setup

### Local Development

```bash
# Install dev dependencies
pip install -r requirements.txt pytest pytest-cov black flake8

# Format code
black *.py

# Lint
flake8 *.py

# Run tests
pytest -v

# Coverage
pytest --cov=. --cov-report=html
```

### Contributing Code

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes
# Test thoroughly
pytest

# Commit with descriptive message
git commit -m "feat: Add new feature"

# Push and create PR
git push origin feature/my-feature
```

### Building Releases

```bash
# Update version in __init__.py
# Update CHANGELOG.md
# Commit version updates

# Create release tag
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# Build Docker image
docker build -t burp-web-clone:1.0.0 .
docker tag burp-web-clone:1.0.0 burp-web-clone:latest

# Push to registry
docker push burp-web-clone:1.0.0
```

---

## System Requirements

### Minimum
- CPU: 1 GHz (dual-core recommended)
- RAM: 512 MB
- Disk: 100 MB
- Network: Ethernet or WiFi

### Recommended
- CPU: 2+ GHz quad-core
- RAM: 2+ GB
- Disk: 1 GB SSD
- Network: 1 Gbps

### For Production
- CPU: 4+ GHz, 8+ cores
- RAM: 8+ GB
- Disk: 50+ GB SSD
- Network: 10 Gbps
- Load Balancer: NGINX/HAProxy
- Database: PostgreSQL
- Cache: Redis
- Logging: ELK Stack

---

## Monitoring & Logging

### Enable Detailed Logging

```python
# In flask_app.py
import logging

logging.basicConfig(level=logging.DEBUG)
app.logger.setLevel(logging.DEBUG)

# Or in proxy_server.py
import logging
ctx.log.setLevel(logging.DEBUG)
```

### Log Files

```bash
# View logs
tail -f logs/burp.log

# Rotate logs
# In flask_app.py:
from logging.handlers import RotatingFileHandler

handler = RotatingFileHandler('logs/burp.log',
                              maxBytes=10*1024*1024,
                              backupCount=10)
app.logger.addHandler(handler)
```

### Monitoring Endpoints

```bash
# Health check
curl http://127.0.0.1:5000/api/status

# Request count
curl http://127.0.0.1:5000/api/requests | jq length

# System metrics (requires psutil)
pip install psutil
```

---

## Security Hardening

### Production Checklist
- [ ] Change `SECRET_KEY` to random 32-character string
- [ ] Disable debug mode (`FLASK_DEBUG=0`)
- [ ] Use HTTPS for web interface (reverse proxy with SSL)
- [ ] Restrict CORS to known domains
- [ ] Enable request rate limiting
- [ ] Use strong passwords if adding authentication
- [ ] Regular security updates: `pip install --upgrade`
- [ ] Firewall: Only allow trusted IPs
- [ ] Monitoring: Enable logging and alerts

### HTTPS for Web Interface

```nginx
# In NGINX reverse proxy config
server {
    listen 443 ssl http2;
    server_name proxy.example.com;
    
    ssl_certificate /etc/ssl/certs/cert.pem;
    ssl_certificate_key /etc/ssl/private/key.pem;
    
    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /socket.io {
        proxy_pass http://127.0.0.1:5000/socket.io;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## Next Steps

- [x] Basic setup complete
- [ ] Configure for your environment
- [ ] Install CA certificate
- [ ] Set up browser proxy
- [ ] Start intercepting traffic
- [ ] Explore advanced features
- [ ] Contribute improvements

For more help, see [README.md](README.md) or open an issue on GitHub.
