# 🚀 Advanced Features & Techniques

## Table of Contents
1. [Custom Scripts & Plugins](#custom-scripts--plugins)
2. [Request/Response Modification](#requestresponse-modification)
3. [Batch Processing](#batch-processing)
4. [Automation & Integration](#automation--integration)
5. [Performance Analysis](#performance-analysis)
6. [Security Testing](#security-testing)
7. [Advanced Filtering](#advanced-filtering)

---

## Custom Scripts & Plugins

### Creating Custom mitmproxy Addons

```python
# In proxy_server.py, extend BurpWebClone class

from mitmproxy import http, ctx
import json

class CustomAddon(BurpWebClone):
    def __init__(self):
        super().__init__()
        self.blocked_keywords = ['admin', 'private']
    
    def request(self, flow: http.HTTPFlow) -> None:
        # Call parent
        super().request(flow)
        
        # Custom logic
        self._apply_custom_filters(flow)
        self._inject_custom_headers(flow)
    
    def _apply_custom_filters(self, flow: http.HTTPFlow) -> None:
        """Block requests containing certain keywords"""
        for keyword in self.blocked_keywords:
            if keyword in flow.request.url.lower():
                ctx.log.warn(f"Blocking request: {flow.request.url}")
                flow.kill()
                return
    
    def _inject_custom_headers(self, flow: http.HTTPFlow) -> None:
        """Inject custom headers into all requests"""
        flow.request.headers['X-Interceptor'] = 'BurpWebClone'
        flow.request.headers['X-Timestamp'] = datetime.utcnow().isoformat()

addons = [CustomAddon()]
```

### Response Modification Script

```python
class ResponseModifier(BurpWebClone):
    def response(self, flow: http.HTTPFlow) -> None:
        super().response(flow)
        
        # Modify JSON responses
        if 'application/json' in flow.response.headers.get('content-type', ''):
            try:
                body = json.loads(flow.response.content)
                
                # Add tracking pixel
                body['_tracking'] = {
                    'intercepted': True,
                    'timestamp': datetime.utcnow().isoformat()
                }
                
                flow.response.content = json.dumps(body).encode()
            except:
                pass
        
        # Replace HTML content
        if 'text/html' in flow.response.headers.get('content-type', ''):
            content = flow.response.content.decode('utf-8', errors='ignore')
            content = content.replace('</body>', '''
                <script>
                console.log('Page intercepted by Burp Web Clone');
                </script>
                </body>
            ''')
            flow.response.content = content.encode()
```

---

## Request/Response Modification

### Modify All Requests

```python
class RequestInjector(BurpWebClone):
    def request(self, flow: http.HTTPFlow) -> None:
        # Inject authorization
        if 'api.example.com' in flow.request.host:
            flow.request.headers['Authorization'] = 'Bearer token_here'
        
        # Add security headers
        flow.request.headers['X-Security-Scan'] = 'active'
        
        # Modify body for POST requests
        if flow.request.method == 'POST':
            try:
                body = json.loads(flow.request.content)
                body['intercepted'] = True
                flow.request.content = json.dumps(body).encode()
            except:
                pass
```

### Parameter Tampering

```python
class ParameterTamperer(BurpWebClone):
    def request(self, flow: http.HTTPFlow) -> None:
        # Modify query parameters
        if 'admin_id' in flow.request.query:
            original = flow.request.query['admin_id']
            flow.request.query['admin_id'] = '999'
            ctx.log.info(f"Tampered admin_id: {original} -> 999")
        
        # Modify POST body parameters
        try:
            body = flow.request.get_text()
            if 'price=' in body:
                body = body.replace('price=100', 'price=1')
                flow.request.content = body.encode()
        except:
            pass
```

---

## Batch Processing

### Export and Analyze Multiple Requests

```python
import csv
import json

def export_to_csv(requests_list, filename='export.csv'):
    """Export intercepted requests to CSV"""
    with open(filename, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Timestamp', 'Method', 'URL', 'Status', 'Size'])
        
        for req in requests_list:
            writer.writerow([
                req.get('timestamp'),
                req['request']['method'],
                req['request']['url'],
                req['response']['status_code'] if req['response'] else 'N/A',
                req['response']['content_length'] if req['response'] else 0
            ])

def batch_send_requests(requests_list):
    """Send multiple requests sequentially"""
    import requests
    
    results = []
    for req in requests_list:
        try:
            response = requests.request(
                method=req['request']['method'],
                url=req['request']['url'],
                headers=req['request']['headers'],
                data=req['request']['body'],
                timeout=10
            )
            results.append({
                'url': req['request']['url'],
                'status': response.status_code,
                'time': response.elapsed.total_seconds()
            })
        except Exception as e:
            results.append({
                'url': req['request']['url'],
                'error': str(e)
            })
    
    return results
```

### Parallel Request Sending

```python
import concurrent.futures
import requests

def parallel_send_requests(requests_list, max_workers=5):
    """Send requests in parallel"""
    results = []
    
    def send_request(req):
        try:
            response = requests.request(
                method=req['request']['method'],
                url=req['request']['url'],
                headers=req['request']['headers'],
                data=req['request']['body'],
                timeout=10
            )
            return {
                'url': req['request']['url'],
                'status': response.status_code,
                'time': response.elapsed.total_seconds()
            }
        except Exception as e:
            return {'url': req['request']['url'], 'error': str(e)}
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
        results = list(executor.map(send_request, requests_list))
    
    return results
```

---

## Automation & Integration

### Command-Line API

```bash
#!/bin/bash
# burp-cli.sh - Command-line wrapper

BASE_URL="http://127.0.0.1:5000"

# Get all requests
get_requests() {
    curl "$BASE_URL/api/requests" | jq '.'
}

# Get request details
get_request() {
    local id=$1
    curl "$BASE_URL/api/requests/$id" | jq '.'
}

# Send repeater request
send_request() {
    local url=$1
    local method=${2:-GET}
    curl -X POST "$BASE_URL/api/repeater/send" \
        -H "Content-Type: application/json" \
        -d "{\"url\":\"$url\",\"method\":\"$method\"}" | jq '.'
}

# Export to HAR
export_har() {
    curl "$BASE_URL/api/requests" | jq '.[] | {url: .request.url, method: .request.method}' > export.json
}

# Main
case "$1" in
    list)
        get_requests
        ;;
    get)
        get_request "$2"
        ;;
    send)
        send_request "$2" "$3"
        ;;
    export)
        export_har
        ;;
    *)
        echo "Usage: $0 {list|get|send|export} [args]"
        ;;
esac
```

### Python API Client

```python
import requests
import json

class BurpWebCloneAPI:
    def __init__(self, base_url='http://127.0.0.1:5000'):
        self.base_url = base_url
        self.session = requests.Session()
    
    def get_requests(self, filter_url=None, filter_method=None):
        """Get intercepted requests"""
        params = {}
        if filter_url:
            params['url'] = filter_url
        if filter_method:
            params['method'] = filter_method
        
        response = self.session.get(f'{self.base_url}/api/requests', params=params)
        return response.json()
    
    def get_request_detail(self, request_id):
        """Get request details"""
        response = self.session.get(f'{self.base_url}/api/requests/{request_id}')
        return response.json()
    
    def send_request(self, url, method='GET', headers=None, body=None):
        """Send request via repeater"""
        data = {
            'url': url,
            'method': method,
            'headers': headers or {},
            'body': body
        }
        response = self.session.post(f'{self.base_url}/api/repeater/send', json=data)
        return response.json()
    
    def decode_base64(self, text):
        """Decode Base64"""
        response = self.session.post(
            f'{self.base_url}/api/decoder/base64/decode',
            json={'text': text}
        )
        return response.json()
    
    def decode_jwt(self, token):
        """Decode JWT"""
        response = self.session.post(
            f'{self.base_url}/api/decoder/jwt/decode',
            json={'text': token}
        )
        return response.json()
    
    def clear_history(self):
        """Clear history"""
        # Use WebSocket for this
        pass

# Usage
client = BurpWebCloneAPI()

# Get all requests
requests_list = client.get_requests()

# Get requests matching pattern
api_requests = client.get_requests(filter_url='api', filter_method='POST')

# Send request
response = client.send_request(
    'https://api.example.com/users',
    method='POST',
    headers={'Content-Type': 'application/json'},
    body='{"name":"John"}'
)

# Decode token
jwt_data = client.decode_jwt('eyJhbGc...')
```

### Jenkins Integration

```groovy
// Jenkinsfile
pipeline {
    agent any
    
    stages {
        stage('Proxy Intercept') {
            steps {
                script {
                    sh '''
                        # Start proxy in background
                        python flask_app.py &
                        FLASK_PID=$!
                        
                        # Run integration tests with proxy
                        http_proxy=http://127.0.0.1:8080 pytest tests/
                        
                        # Export results
                        curl http://127.0.0.1:5000/api/requests > proxy_output.json
                        
                        # Kill proxy
                        kill $FLASK_PID
                    '''
                }
            }
        }
        
        stage('Analyze') {
            steps {
                script {
                    sh 'python analyze_proxy_output.py proxy_output.json'
                }
            }
        }
    }
}
```

---

## Performance Analysis

### Request/Response Timing

```python
class PerformanceAnalyzer(BurpWebClone):
    def __init__(self):
        super().__init__()
        self.timings = {}
    
    def request(self, flow: http.HTTPFlow) -> None:
        super().request(flow)
        
        flow_id = self._generate_flow_id(flow)
        self.timings[flow_id] = {
            'request_time': datetime.utcnow(),
            'url': flow.request.url
        }
    
    def response(self, flow: http.HTTPFlow) -> None:
        super().response(flow)
        
        flow_id = self._generate_flow_id(flow)
        if flow_id in self.timings:
            duration = datetime.utcnow() - self.timings[flow_id]['request_time']
            self.timings[flow_id]['duration'] = duration.total_seconds()
            self.timings[flow_id]['response_time'] = datetime.utcnow()
            
            ctx.log.info(f"Request took {duration.total_seconds():.2f}s: {self.timings[flow_id]['url']}")

def generate_performance_report(timings):
    """Generate performance analysis"""
    import statistics
    
    durations = [t.get('duration', 0) for t in timings.values() if 'duration' in t]
    
    if not durations:
        return None
    
    return {
        'total_requests': len(timings),
        'avg_response_time': statistics.mean(durations),
        'median_response_time': statistics.median(durations),
        'min_response_time': min(durations),
        'max_response_time': max(durations),
        'std_dev': statistics.stdev(durations) if len(durations) > 1 else 0
    }
```

### Bandwidth Analysis

```python
class BandwidthAnalyzer(BurpWebClone):
    def __init__(self):
        super().__init__()
        self.bandwidth = {
            'upstream': 0,
            'downstream': 0,
            'by_domain': {}
        }
    
    def request(self, flow: http.HTTPFlow) -> None:
        super().request(flow)
        
        request_size = len(flow.request.content or b'')
        self.bandwidth['upstream'] += request_size
        
        domain = flow.request.host
        if domain not in self.bandwidth['by_domain']:
            self.bandwidth['by_domain'][domain] = {'up': 0, 'down': 0}
        
        self.bandwidth['by_domain'][domain]['up'] += request_size
    
    def response(self, flow: http.HTTPFlow) -> None:
        super().response(flow)
        
        if flow.response:
            response_size = len(flow.response.content or b'')
            self.bandwidth['downstream'] += response_size
            
            domain = flow.request.host
            if domain not in self.bandwidth['by_domain']:
                self.bandwidth['by_domain'][domain] = {'up': 0, 'down': 0}
            
            self.bandwidth['by_domain'][domain]['down'] += response_size
```

---

## Security Testing

### SQL Injection Testing

```python
SQL_INJECTION_PAYLOADS = [
    "' OR '1'='1",
    "'; DROP TABLE users; --",
    "1' UNION SELECT NULL--",
    "admin' --",
    "' OR 1=1 --"
]

def test_sql_injection(url, param_name):
    """Test for SQL injection vulnerabilities"""
    import requests
    
    results = []
    for payload in SQL_INJECTION_PAYLOADS:
        params = {param_name: payload}
        try:
            response = requests.get(url, params=params, timeout=10)
            
            # Check for SQL error patterns
            if any(error in response.text for error in 
                   ['SQL', 'mysql_fetch', 'Warning', 'syntax error']):
                results.append({
                    'payload': payload,
                    'vulnerable': True,
                    'status': response.status_code
                })
        except:
            pass
    
    return results
```

### XSS Testing

```python
XSS_PAYLOADS = [
    "<script>alert('XSS')</script>",
    "<img src=x onerror=alert('XSS')>",
    "<svg onload=alert('XSS')>",
    "'>alert('XSS')</",
    "\"><script>alert('XSS')</script>"
]

def test_xss(url, param_name):
    """Test for XSS vulnerabilities"""
    import requests
    from urllib.parse import parse_qs
    
    results = []
    for payload in XSS_PAYLOADS:
        params = {param_name: payload}
        try:
            response = requests.get(url, params=params, timeout=10)
            
            # Check if payload reflected in response
            if payload in response.text:
                results.append({
                    'payload': payload,
                    'vulnerable': True,
                    'reflected': True
                })
        except:
            pass
    
    return results
```

### Authentication Testing

```python
class AuthenticationTester:
    @staticmethod
    def test_basic_auth(url, username, password):
        """Test Basic Authentication"""
        import requests
        from requests.auth import HTTPBasicAuth
        
        try:
            response = requests.get(url, auth=HTTPBasicAuth(username, password))
            return {
                'method': 'Basic',
                'success': response.status_code < 400,
                'status': response.status_code
            }
        except Exception as e:
            return {'method': 'Basic', 'error': str(e)}
    
    @staticmethod
    def test_jwt_token(url, token):
        """Test JWT Bearer Token"""
        import requests
        
        try:
            headers = {'Authorization': f'Bearer {token}'}
            response = requests.get(url, headers=headers)
            return {
                'method': 'JWT',
                'success': response.status_code < 400,
                'status': response.status_code
            }
        except Exception as e:
            return {'method': 'JWT', 'error': str(e)}
    
    @staticmethod
    def test_api_key(url, api_key):
        """Test API Key Authentication"""
        import requests
        
        try:
            headers = {'X-API-Key': api_key}
            response = requests.get(url, headers=headers)
            return {
                'method': 'API_KEY',
                'success': response.status_code < 400,
                'status': response.status_code
            }
        except Exception as e:
            return {'method': 'API_KEY', 'error': str(e)}
```

---

## Advanced Filtering

### Complex Filter Rules

```python
class AdvancedFilter(BurpWebClone):
    def __init__(self):
        super().__init__()
        self.filter_rules = [
            {'type': 'regex', 'pattern': r'\.js$', 'action': 'exclude'},
            {'type': 'regex', 'pattern': r'\.css$', 'action': 'exclude'},
            {'type': 'domain', 'value': 'analytics.google.com', 'action': 'exclude'},
            {'type': 'status_code', 'value': 304, 'action': 'exclude'},
            {'type': 'content_type', 'value': 'image', 'action': 'exclude'}
        ]
    
    def apply_filter_rules(self, flow: http.HTTPFlow) -> bool:
        """Apply complex filter rules"""
        for rule in self.filter_rules:
            if rule['type'] == 'regex':
                import re
                if re.search(rule['pattern'], flow.request.url):
                    return rule['action'] == 'exclude'
            
            elif rule['type'] == 'domain':
                if rule['value'] in flow.request.host:
                    return rule['action'] == 'exclude'
            
            elif rule['type'] == 'status_code':
                if flow.response and flow.response.status_code == rule['value']:
                    return rule['action'] == 'exclude'
            
            elif rule['type'] == 'content_type':
                ct = flow.response.headers.get('content-type', '') if flow.response else ''
                if rule['value'] in ct:
                    return rule['action'] == 'exclude'
        
        return False
    
    def request(self, flow: http.HTTPFlow) -> None:
        if self.apply_filter_rules(flow):
            flow.kill()
            return
        
        super().request(flow)
```

---

Continue exploring advanced features by modifying scripts and extending functionality!
