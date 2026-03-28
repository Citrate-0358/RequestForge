# 🎯 Quick Start Guide - 5 Minutes to Intercepting Traffic

## Step 1: Install Dependencies (2 minutes)

### Windows
```powershell
# Open PowerShell as Administrator
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### macOS/Linux
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

## Step 2: Generate CA Certificate (1 minute)

```bash
python certificates.py generate
```

✅ You'll see:
```
[+] CA Certificate generated: .mitmproxy/mitmproxy-ca-cert.pem
[+] CA Private Key generated: .mitmproxy/mitmproxy-ca-key.pem
```

---

## Step 3: Install CA Certificate (1 minute)

### Windows
```powershell
python certificates.py install
```

### macOS
```bash
python certificates.py install
```

### Linux
```bash
sudo python certificates.py install
```

### Firefox (All Platforms)
1. Settings → Privacy & Security
2. Certificates → View Certificates → Authorities tab
3. Import → `.mitmproxy/mitmproxy-ca-cert.pem`
4. ✅ Trust it

---

## Step 4: Start the Proxy (1 minute)

**Terminal Window 1:**
```bash
mitmproxy -s proxy_server.py --listen-host 127.0.0.1 --listen-port 8080
```

You should see:
```
Listening on http://127.0.0.1:8080/
```

**Terminal Window 2:**
```bash
python flask_app.py
```

You should see:
```
Burp Web Clone - Backend Server
Starting Flask backend on http://127.0.0.1:5000
```

---

## Step 5: Configure Browser Proxy

### Firefox (Easiest)
1. Settings → Network Settings
2. Scroll to "Network Proxy"
3. Select "Manual proxy configuration"
4. HTTP Proxy: `127.0.0.1` | Port: `8080`
5. ☑️ Use this proxy for all protocols
6. Click OK

### Chrome
Launch with flag:
```bash
google-chrome --proxy-server="http://127.0.0.1:8080"
```

---

## Step 6: Start Intercepting! 🎉

Open browser to **http://127.0.0.1:5000**

1. **Proxy History Tab**: See all requests in real-time
2. **Click any request**: View full details
3. **Repeater Tab**: Edit and resend requests
4. **Decoder Tab**: Encode/decode data

---

## Common Tasks

### Find a specific request
```
Proxy History → Filter by URL → Type: "api"
```

### Edit and resend a request
```
1. Find request in history
2. Double-click it → Loads to Repeater
3. Modify anything
4. Click "Send Request"
5. See response instantly
```

### Decode a JWT token
```
1. Go to Decoder tab
2. Click "JWT" button
3. Paste token
4. Click "Decode"
5. View header and payload
```

### Export all traffic
```
Proxy History → "Export HAR" button
→ Opens in default application
```

---

## Stop Everything

```bash
# In each terminal, press Ctrl+C

# Or kill processes:
# Kill mitmproxy
pkill mitmproxy

# Kill Flask
pkill -f "python flask_app.py"
```

---

## Troubleshooting

### HTTPS Not Working
```
1. Did you see browser SSL warning?
   → Normal on first HTTPS request
   → Click "Advanced" and "Proceed"

2. Certificate not installed?
   → Run: python certificates.py install
   → Or manually import in Firefox
```

### Request Not Appearing
```
1. Is proxy port 8080 visible?
   → netstat -an | find "8080" (Windows)
   → netsh int ipv4 show tcpstats (Windows)
   
2. Is browser proxy configured?
   → Check Firefox: Settings → Network
   
3. Is mitmproxy running?
   → Should show "Listening..."
```

### Can't Access http://127.0.0.1:5000
```
1. Is Flask running on port 5000?
   → Look for: "Starting Flask backend"
   
2. Try: http://localhost:5000
   
3. Check firewall isn't blocking localhost
```

---

## What Happens Next?

- **Traffic appears in real-time** - Every HTTP/HTTPS request
- **No browser warnings** - After certificate is trusted
- **Full request/response** - Inspect everything
- **Edit and resend** - Modify any request
- **See response** - Get response immediately

---

## Pro Tips 💡

1. **Keyboard Shortcut**: `Ctrl+G` to load request to Repeater
2. **Search**: Filter hundreds of requests instantly
3. **Exclude Domains**: Reduce noise from tracking pixels
4. **Export HAR**: Use results in other tools
5. **Dark UI**: Eye-friendly for long sessions

---

## Next Steps

- 📖 Read [README.md](README.md) for advanced features
- ⚙️ Check [SETUP.md](SETUP.md) for configuration
- 🚀 Explore [ADVANCED.md](ADVANCED.md) for scripting

---

**Happy intercepting! 🎉**

Got stuck? Check `/memories/session/troubleshooting.md` or open an issue.
