"""
Flask backend for RequestForge - Advanced HTTP Interceptor.
Provides REST API and event-based communication for real-time interception and testing.
"""

from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_socketio import SocketIO, emit, join_room, leave_room
from proxy_server import RequestForgeAddon
import threading
import json
import base64
import os
from datetime import datetime
from typing import Optional

# Initialize Flask app
app = Flask(__name__, 
           template_folder='templates',
           static_folder='static')

# Security configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'requestforge-dev-key-change-in-production')
app.config['JSON_SORT_KEYS'] = False

# Initialize SocketIO
socketio = SocketIO(app, 
                   cors_allowed_origins=['http://localhost:5000', 'http://127.0.0.1:5000', 'localhost', '127.0.0.1', '*'],
                   async_mode='threading',
                   ping_timeout=60,
                   ping_interval=25)

# Global proxy instance
proxy_addon = RequestForgeAddon()

# Storage for intercepted requests
intercepted_requests = {}
request_filters = {
    'url_search': '',
    'method_filter': [],
    'status_filter': [],
    'content_type_filter': []
}

# Queue for events from proxy
event_queue = []


# =============================================================================
# SOCKET.IO EVENTS
# =============================================================================

@socketio.on('connect')
def handle_connect():
    """Handle client connection."""
    print(f"Client connected: {request.sid}")
    emit('connection_response', {
        'data': 'Connected to Burp Web Clone',
        'timestamp': datetime.utcnow().isoformat()
    })
    
    # Send initial history
    emit('initial_history', {
        'requests': proxy_addon.request_history[-50:]  # Last 50 requests
    })


@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection."""
    print(f"Client disconnected: {request.sid}")


@socketio.on('request_filter')
def handle_filter(data):
    """Apply filters to request interception."""
    filter_type = data.get('type')
    filter_value = data.get('value')
    
    proxy_addon.set_filter(filter_type, filter_value)
    emit('filter_applied', {'status': 'success', 'filter': filter_type}, broadcast=True)


@socketio.on('modify_request')
def handle_modify_request(data):
    """Handle request modification for Repeater."""
    flow_id = data.get('id')
    modified_request = data.get('request')
    
    if flow_id in proxy_addon.intercepted_flows:
        flow = proxy_addon.intercepted_flows[flow_id]
        proxy_addon.modify_request(flow, modified_request)
        emit('request_modified', {'id': flow_id, 'status': 'success'}, broadcast=True)


@socketio.on('resend_request')
def handle_resend_request(data):
    """Resend an intercepted request."""
    import requests as req
    
    flow_id = data.get('id')
    url = data.get('url')
    method = data.get('method', 'GET')
    headers = data.get('headers', {})
    body = data.get('body')
    
    try:
        if method == 'GET':
            response = req.get(url, headers=headers, timeout=10)
        elif method == 'POST':
            response = req.post(url, headers=headers, data=body, timeout=10)
        elif method == 'PUT':
            response = req.put(url, headers=headers, data=body, timeout=10)
        elif method == 'DELETE':
            response = req.delete(url, headers=headers, timeout=10)
        else:
            response = req.request(method, url, headers=headers, data=body, timeout=10)
        
        emit('resend_response', {
            'status_code': response.status_code,
            'headers': dict(response.headers),
            'body': response.text,
            'timestamp': datetime.utcnow().isoformat()
        }, broadcast=True)
    except Exception as e:
        emit('resend_error', {
            'error': str(e),
            'timestamp': datetime.utcnow().isoformat()
        }, broadcast=True)


@socketio.on('clear_history')
def handle_clear_history():
    """Clear all intercepted requests."""
    proxy_addon.intercepted_flows.clear()
    proxy_addon.request_history.clear()
    emit('history_cleared', {'status': 'success'}, broadcast=True)


@socketio.on('export_har')
def handle_export_har():
    """Export intercepted traffic as HAR format."""
    har_data = {
        'log': {
            'version': '1.2',
            'creator': {
                'name': 'Burp Web Clone',
                'version': '1.0'
            },
            'entries': []
        }
    }
    
    for flow_data in proxy_addon.request_history:
        entry = {
            'startedDateTime': flow_data.get('timestamp', ''),
            'time': 0,
            'request': {
                'method': flow_data['request']['method'],
                'url': flow_data['request']['url'],
                'httpVersion': 'HTTP/1.1',
                'headers': [{'name': k, 'value': v} for k, v in flow_data['request']['headers'].items()],
                'bodySize': flow_data['request']['content_length']
            },
            'response': {
                'status': flow_data['response']['status_code'],
                'statusText': 'OK',
                'headers': [{'name': k, 'value': v} for k, v in (flow_data['response']['headers'] or {}).items()],
                'bodySize': flow_data['response']['content_length']
            } if flow_data['response'] else {},
            'cache': {},
            'timings': {}
        }
        har_data['log']['entries'].append(entry)
    
    emit('har_export', har_data, broadcast=True)


# =============================================================================
# REST API ENDPOINTS
# =============================================================================

@app.route('/api/proxy_event', methods=['POST'])
def receive_proxy_event():
    """Receive events from mitmproxy addon and store in queue."""
    try:
        data = request.get_json()
        event_type = data.get('event')
        event_data = data.get('data')
        
        print(f"[FLASK] ✓ Received {event_type} from proxy - storing in queue")
        
        # Store event in queue for polling
        event_queue.append({
            'event': event_type,
            'data': event_data,
            'timestamp': datetime.utcnow().isoformat()
        })
        
        print(f"[FLASK] Queue now has {len(event_queue)} events")
        
        return jsonify({'status': 'success'}), 200
    except Exception as e:
        print(f"[FLASK] ERROR in proxy_event: {type(e).__name__}: {e}")
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/api/events', methods=['GET'])
def get_events():
    """Polling endpoint - return pending events from queue."""
    global event_queue
    events = event_queue.copy()
    event_queue.clear()
    print(f"[FLASK] Polling: returning {len(events)} events")
    return jsonify(events)


@app.route('/')
def index():
    """Serve main page."""
    return render_template('index.html')


@app.route('/api/requests')
def get_requests():
    """Get all intercepted requests with optional filtering."""
    requests_list = proxy_addon.request_history
    
    # Apply filters
    url_search = request.args.get('url', '').lower()
    method = request.args.get('method', '').upper()
    
    if url_search:
        requests_list = [r for r in requests_list if url_search in r['request']['url'].lower()]
    
    if method:
        requests_list = [r for r in requests_list if r['request']['method'] == method]
    
    return jsonify(requests_list)


@app.route('/api/requests/<flow_id>')
def get_request_detail(flow_id):
    """Get detailed information about a specific intercepted request."""
    if flow_id in proxy_addon.intercepted_flows:
        flow = proxy_addon.intercepted_flows[flow_id]
        return jsonify(proxy_addon._serialize_flow(flow, include_body=True))
    
    return jsonify({'error': 'Request not found'}), 404


@app.route('/api/requests/<flow_id>/body')
def get_request_body(flow_id):
    """Get the body of a request or response."""
    body_type = request.args.get('type', 'request')  # 'request' or 'response'
    
    if flow_id not in proxy_addon.intercepted_flows:
        return jsonify({'error': 'Flow not found'}), 404
    
    flow = proxy_addon.intercepted_flows[flow_id]
    
    if body_type == 'response' and flow.response:
        content = flow.response.content
    else:
        content = flow.request.content
    
    if not content:
        return jsonify({'body': '', 'encoding': 'utf-8'})
    
    try:
        body = content.decode('utf-8')
        return jsonify({'body': body, 'encoding': 'utf-8'})
    except:
        body_b64 = base64.b64encode(content).decode('utf-8')
        return jsonify({'body': body_b64, 'encoding': 'base64'})


@app.route('/api/requests/<flow_id>/modify', methods=['POST'])
def modify_request_api(flow_id):
    """Modify an intercepted request (for Repeater)."""
    data = request.json
    modified_request = data.get('request')
    
    if flow_id in proxy_addon.intercepted_flows:
        flow = proxy_addon.intercepted_flows[flow_id]
        proxy_addon.modify_request(flow, modified_request)
        return jsonify({'status': 'success', 'message': 'Request modified'})
    
    return jsonify({'error': 'Request not found'}), 404


@app.route('/api/repeater/send', methods=['POST'])
def repeater_send():
    """Send a custom HTTP request (Repeater functionality)."""
    import requests as req
    
    data = request.json
    url = data.get('url')
    method = data.get('method', 'GET')
    headers = data.get('headers', {})
    body = data.get('body')
    
    if not url:
        return jsonify({'error': 'URL is required'}), 400
    
    try:
        if method == 'GET':
            response = req.get(url, headers=headers, timeout=10)
        elif method == 'POST':
            response = req.post(url, headers=headers, data=body, timeout=10)
        elif method == 'PUT':
            response = req.put(url, headers=headers, data=body, timeout=10)
        elif method == 'DELETE':
            response = req.delete(url, headers=headers, timeout=10)
        elif method == 'PATCH':
            response = req.patch(url, headers=headers, data=body, timeout=10)
        else:
            response = req.request(method, url, headers=headers, data=body, timeout=10)
        
        response_body = response.text
        
        return jsonify({
            'status_code': response.status_code,
            'headers': dict(response.headers),
            'body': response_body,
            'size': len(response.content),
            'timestamp': datetime.utcnow().isoformat()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/decoder/base64/encode', methods=['POST'])
def decoder_base64_encode():
    """Encode text to Base64."""
    data = request.json.get('text', '')
    encoded = base64.b64encode(data.encode()).decode()
    return jsonify({'result': encoded})


@app.route('/api/decoder/base64/decode', methods=['POST'])
def decoder_base64_decode():
    """Decode Base64 to text."""
    data = request.json.get('text', '')
    try:
        decoded = base64.b64decode(data).decode()
        return jsonify({'result': decoded})
    except:
        return jsonify({'error': 'Invalid Base64'}), 400


@app.route('/api/decoder/url/encode', methods=['POST'])
def decoder_url_encode():
    """URL encode text."""
    from urllib.parse import quote
    data = request.json.get('text', '')
    encoded = quote(data)
    return jsonify({'result': encoded})


@app.route('/api/decoder/url/decode', methods=['POST'])
def decoder_url_decode():
    """URL decode text."""
    from urllib.parse import unquote
    data = request.json.get('text', '')
    decoded = unquote(data)
    return jsonify({'result': decoded})


@app.route('/api/decoder/hex/encode', methods=['POST'])
def decoder_hex_encode():
    """Encode text to Hex."""
    data = request.json.get('text', '')
    encoded = data.encode().hex()
    return jsonify({'result': encoded})


@app.route('/api/decoder/hex/decode', methods=['POST'])
def decoder_hex_decode():
    """Decode Hex to text."""
    data = request.json.get('text', '')
    try:
        decoded = bytes.fromhex(data).decode()
        return jsonify({'result': decoded})
    except:
        return jsonify({'error': 'Invalid Hex'}), 400


@app.route('/api/decoder/jwt/decode', methods=['POST'])
def decoder_jwt_decode():
    """Decode JWT token."""
    data = request.json.get('text', '')
    try:
        parts = data.split('.')
        if len(parts) != 3:
            return jsonify({'error': 'Invalid JWT format'}), 400
        
        # Decode header and payload
        header = base64.urlsafe_b64decode(parts[0] + '==')
        payload = base64.urlsafe_b64decode(parts[1] + '==')
        
        return jsonify({
            'header': json.loads(header),
            'payload': json.loads(payload),
            'signature': parts[2]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/status')
def get_status():
    """Get proxy status and statistics."""
    return jsonify({
        'status': 'running',
        'total_requests': len(proxy_addon.request_history),
        'intercepted_flows': len(proxy_addon.intercepted_flows),
        'filters': proxy_addon.filters,
        'timestamp': datetime.utcnow().isoformat()
    })


@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors."""
    return jsonify({'error': 'Not found'}), 404


@app.errorhandler(500)
def server_error(e):
    """Handle 500 errors."""
    return jsonify({'error': 'Internal server error'}), 500


# =============================================================================
# MAIN EXECUTION
# =============================================================================

if __name__ == '__main__':
    # Set WebSocket callback for proxy addon
    def ws_emit(event, data):
        socketio.emit(event, data, broadcast=True)
    
    proxy_addon.websocket_callback = ws_emit
    
    print("=" * 60)
    print("Burp Web Clone - Backend Server")
    print("=" * 60)
    print("Starting Flask backend on http://127.0.0.1:5000")
    print("Configure your browser proxy to: 127.0.0.1:8080")
    print("=" * 60)
    
    # Run with production-ready settings
    socketio.run(
        app,
        host='127.0.0.1',
        port=5000,
        debug=False,
        use_reloader=False,
        log_output=True
    )
