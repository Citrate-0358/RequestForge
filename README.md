# � RequestForge - Advanced HTTP Interceptor & Proxy Testing Suite

A professional-grade, web-based HTTP/HTTPS proxy interceptor built with Python, Flask, and mitmproxy. This is an advanced alternative to Burp Suite Community Edition with modern responsive web UI and real-time event streaming.

![RequestForge Interface](https://img.shields.io/badge/Status-Active%20Development-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![Python](https://img.shields.io/badge/Python-3.8%2B-blue)

---

## ✨ Features

### Core Functionality
- **🕵️ Proxy History** - Real-time HTTP/HTTPS traffic interception with searchable table
- **🔄 Repeater** - Edit and resend HTTP requests with full request/response inspection
- **🔐 Decoder** - Multiple encoding/decoding tools:
  - Base64
  - URL Encoding
  - Hex
  - JWT Token Decoder
  - JSON Formatter
- **⚙️ Advanced Filters** - Filter traffic by URL pattern, method, status code
- **📊 Real-time Dashboard** - WebSocket-powered live updates
- **💾 HAR Export** - Export traffic as HAR format for compatibility
- **🔒 Complete SSL/TLS Support** - Intercept HTTPS traffic with proper CA certificate handling

### Advanced Features
- **Custom Request Modification** - Edit any aspect of intercepted requests
- **Batch Request Sending** - Send multiple modified requests
- **Request/Response Comparison** - Side-by-side view of modifications
- **Keyword Search** - Search across all request/response data
- **Selective Logging** - Filter by MIME type, status code, domain exclusion
- **Performance Optimized** - Handles high-volume traffic without lag
- **Dark Mode Support** - Eye-friendly interface for long sessions

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

#### Option 1: Native Installation

1. **Clone or download the repository:**
```bash
git clone https://github.com/yourusername/burp-web-clone.git
cd burp-web-clone
```

2. **Create a virtual environment:**
```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Generate CA certificate (for HTTPS interception):**
```bash
python certificates.py generate
python certificates.py install
```

5. **Start the backends:**

**Terminal 1 - Start mitmproxy addon:**
```bash
mitmproxy -s proxy_server.py --listen-host 127.0.0.1 --listen-port 8080
```

**Terminal 2 - Start Flask backend:**
```bash
python flask_app.py
```

6. **Open browser to http://127.0.0.1:5000**

#### Option 2: Docker Installation

1. **Build and run with Docker Compose:**
```bash
docker-compose up -d
```

2. **Access at http://127.0.0.1:5000**

3. **View logs:**
```bash
docker-compose logs -f
```

---

## 🔧 Configuration

### Proxy Setup

#### Firefox
1. Settings → Network Settings
2. Scroll to "Network Proxy"
3. Select "Manual proxy configuration"
4. HTTP Proxy: `127.0.0.1` Port: `8080`
5. Check "Use this proxy for all protocols"

#### Chrome/Chromium
Launch with proxy flag:
```bash
google-chrome --proxy-server="http://127.0.0.1:8080"
```

Or use system proxy settings (Windows/macOS).

#### Safari
System Preferences → Network → Advanced → Proxies:
- Web Proxy (HTTP): `127.0.0.1:8080`
- Secure Web Proxy (HTTPS): `127.0.0.1:8080`

#### Edge
Settings → Network settings → Proxy setup:
- Manual proxy setup: ON
- Proxy address: `127.0.0.1:8080`

### CA Certificate Installation

**⚠️ Important:** For HTTPS/SSL interception, install the CA certificate:

#### Windows
```bash
python certificates.py install
```

Or manually:
```powershell
certutil -addstore -f "Root" "path\to\mitmproxy-ca-cert.pem"
```

#### macOS
```bash
python certificates.py install
```

#### Linux
```bash
sudo python certificates.py install
```

#### Manual Installation
1. Download certificate from: `.mitmproxy/mitmproxy-ca-cert.pem`
2. Import into trusted root certificates in your OS

---

## 📖 Usage Guide

### Proxy History
1. Configure browser to use proxy (see Configuration above)
2. Browse normally - all traffic appears in real-time
3. Click on any request to view details:
   - **Request Tab**: Method, URL, headers, body, query parameters
   - **Response Tab**: Status, headers, response body
   - **Raw Tab**: Full HTTP request format

### Repeater
1. Select a request from history
2. Double-click or right-click "Load to Repeater"
3. Modify any aspect:
   - Method, URL
   - Headers (JSON format)
   - Request body
4. Click "Send Request"
5. View response in real-time

**Keyboard Shortcuts:**
- `Ctrl+G` - Load selected request to Repeater
- `Ctrl+R` - Send request in Repeater

### Decoder Tools

#### Base64
```
Input: Hello World
Encode → SGVsbG8gV29ybGQ=
```

#### URL Encoding
```
Input: Hello & goodbye
Encode → Hello%20%26%20goodbye
```

#### JWT Decoder
Paste JWT token to automatically decode header, payload, and signature.

#### JSON Formatter
Automatically format/minify JSON with syntax validation.

### Filtering & Search
- **URL Filter**: Search requests by URL substring
- **Method Filter**: Filter by HTTP method (GET, POST, etc.)
- **Status Code Filter**: Show only specific status codes
- **Domain Exclusion**: Exclude tracking/analytics domains

### Export
- **HAR Export**: Export all traffic as HAR file for analysis in other tools
- Compatible with:
  - Burp Suite
  - Fiddler
  - Charles Proxy
  - Apache JMeter

---

## 🔒 Security Considerations

### SSL/TLS Interception
- The proxy creates a temporary CA certificate on first run
- Certificate is NOT trusted by default (browser warnings are normal on first HTTPS request)
- Install the certificate to trust it system-wide
- All traffic is decrypted locally for inspection

### Network Security
- **Backend runs on localhost (127.0.0.1) by default** - not accessible from network
- All WebSocket connections are local-only
- No data is sent to external servers
- For remote access, use SSH tunneling:
  ```bash
  ssh -L 5000:127.0.0.1:5000 -L 8080:127.0.0.1:8080 user@remote.server
  ```

### HTTPS Certificate Warnings
- First HTTPS request may show security warning
- This is normal - the proxy is intercepting the connection
- After installing CA certificate, warnings disappear

---

## 🚨 Advanced Features

### Request Modification
Edit raw HTTP requests with full control:
```
POST /api/users HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer token123

{"name":"John","email":"john@example.com"}
```

### Batch Processing
1. Filter requests by criteria
2. Export as HAR
3. Process with external tools
4. Import results

### Custom Filters
In Settings tab:
- Exclude file extensions (css, js, images, fonts)
- Exclude specific domains
- Filter by content type
- Status code filtering

### Performance Optimization
- Binary files (images, videos) are automatically excluded
- Text-based content only ($text/* MIME types)
- Configurable history size (default: 1000 requests)
- Automatic cleanup of old requests

---

## 📡 API Reference

### WebSocket Events

```javascript
// Client → Server
socket.emit('request_filter', {
    type: 'url_pattern',
    value: '.*api.*'
});

socket.emit('modify_request', {
    id: 'request_id',
    request: 'modified_http_text'
});

socket.emit('resend_request', {
    id: 'request_id',
    method: 'POST',
    url: 'https://example.com',
    headers: {},
    body: 'request_body'
});

// Server → Client
socket.on('new_request', (flow) => { /* ... */ });
socket.on('new_response', (response) => { /* ... */ });
socket.on('filter_applied', (data) => { /* ... */ });
```

### REST API Endpoints

#### Requests
```bash
# Get all requests
GET /api/requests

# Get request detail
GET /api/requests/<flow_id>

# Get request/response body
GET /api/requests/<flow_id>/body?type=request

# Modify request
POST /api/requests/<flow_id>/modify
```

#### Repeater
```bash
# Send custom request
POST /api/repeater/send
Body: {
    "url": "https://example.com",
    "method": "POST",
    "headers": {...},
    "body": "..."
}
```

#### Decoders
```bash
POST /api/decoder/base64/encode
POST /api/decoder/base64/decode
POST /api/decoder/url/encode
POST /api/decoder/url/decode
POST /api/decoder/hex/encode
POST /api/decoder/hex/decode
POST /api/decoder/jwt/decode
```

#### Status
```bash
GET /api/status
Returns: {
    "status": "running",
    "total_requests": 42,
    "intercepted_flows": 42,
    "filters": {...}
}
```

---

## 🐛 Troubleshooting

### HTTPS Connections Fail
```
⚠️ Solution:
1. Generate CA certificate: python certificates.py generate
2. Install certificate: python certificates.py install
3. Restart browser
4. You may need to restart the proxy service
```

### Proxy Not Intercepting Traffic
```
⚠️ Check:
1. Proxy server running on port 8080?
   netstat -an | grep 8080
2. Browser proxy settings configured correctly?
3. firewall blocking local connections?
4. Try: mitmproxy -s proxy_server.py --listen-host 0.0.0.0
```

### WebSocket Connection Fails
```
⚠️ Solution:
1. Flask backend must be running on port 5000
2. Check firewall settings
3. Verify CORS settings in flask_app.py
```

### Certificate Errors in Browser
```
⚠️ Solution:
1. Clear browser SSL cache
2. Usually appears on first HTTPS request - normal
3. After installing CA cert, errors should disappear
4. Try private/incognito window
```

### High Memory Usage
```
⚠️ Solution:
1. Clear history periodically (clear-history button)
2. Filter out large binary files in Settings
3. Reduce history size: Edit max_history in proxy_server.py
```

---

## 📊 Architecture

```
┌──────────────────────────────────────────────────────┐
│                    Web Browser                       │
│          (Firefox, Chrome, Safari, Edge)             │
└──────────────────┬───────────────────────────────────┘
                   │ HTTP/HTTPS Traffic
                   ▼
┌──────────────────────────────────────────────────────┐
│           mitmproxy on 127.0.0.1:8080               │
│              (proxy_server.py Addon)                 │
│  - Intercepts all traffic                           │
│  - Applies filters                                  │
│  - Emits WebSocket events                           │
└──────────────────┬───────────────────────────────────┘
                   │ WebSocket/REST
                   ▼
┌──────────────────────────────────────────────────────┐
│     Flask Backend on 127.0.0.1:5000                 │
│  - REST API endpoints                               │
│  - WebSocket server                                 │
│  - Request modification                             │
│  - Decoder utilities                                │
└──────────────────┬───────────────────────────────────┘
                   │ HTTP
                   ▼
┌──────────────────────────────────────────────────────┐
│                  Web Frontend                        │
│  - Proxy History                                    │
│  - Repeater                                         │
│  - Decoder Tools                                    │
│  - Settings & Filters                               │
└──────────────────────────────────────────────────────┘
```

---

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- [ ] Database support (SQLite/PostgreSQL) for persistent history
- [ ] Web application fuzzer
- [ ] Macro/script recording and playback
- [ ] Request/response templates
- [ ] Intruder tool (fuzzing)
- [ ] Scanner module
- [ ] API testing framework
- [ ] Load testing tools
- [ ] Mobile app support
- [ ] Dark mode

### Development Setup
```bash
# Install dev dependencies
pip install -r requirements.txt pytest pytest-cov

# Run tests
pytest

# Check coverage
pytest --cov=.
```

---

## 📝 Roadmap

### Phase 1 (Current)
- [x] Proxy History
- [x] Repeater
- [x] Basic Decoders
- [x] WebSocket streaming
- [x] HAR export

### Phase 2 (Planned)
- [ ] Persistent storage
- [ ] Advanced fuzzing
- [ ] Macro recording
- [ ] Performance analysis

### Phase 3 (Future)
- [ ] Mobile application
- [ ] Collaborative sessions
- [ ] Cloud sync
- [ ] IDE integration

---

## 📄 License

MIT License - feel free to use, modify, and distribute

```
Copyright (c) 2024 Burp Web Clone Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 🙏 Acknowledgments

Built with:
- [mitmproxy](https://mitmproxy.org/) - Core proxy engine
- [Flask](https://flask.palletsprojects.com/) - Backend framework
- [Socket.IO](https://socket.io/) - Real-time communication
- [Python](https://www.python.org/) - Programming language

---

## 💬 Support

- 📧 Issues/Bugs: Open GitHub issue
- 💡 Feature Requests: Discussions tab
- 📚 Documentation: See [SETUP.md](SETUP.md) and [ADVANCED.md](ADVANCED.md)

---

## 🔗 Related Projects

- [Hetty](https://github.com/dstotijn/hetty) - Written in Go
- [Caido](https://caido.io/) - Rust-based with Web UI
- [Burp Suite Community](https://portswigger.net/burp/community)
- [Fiddler](https://www.telerik.com/fiddler)
- [Charles Proxy](https://www.charlesproxy.com/)

---

## 📊 Stats

- **Lines of Code**: 3000+
- **Dependencies**: 9
- **Supported Platforms**: Windows, macOS, Linux
- **Browser Support**: Chrome, Firefox, Safari, Edge
- **Python Version**: 3.8+

---

**🌟 If you find this project useful, please consider giving it a star!**
