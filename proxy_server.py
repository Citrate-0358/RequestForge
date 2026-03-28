"""
Main mitmproxy addon for RequestForge - Advanced HTTP Interceptor.
Extends basic HTTP interception with advanced filtering and modification capabilities.
"""

from mitmproxy import http, ctx
from mitmproxy.tools.main import master
from mitmproxy.addons import core, proxyserver
from datetime import datetime
import json
import base64
from typing import Optional, Dict, Any
import hashlib
import requests
import threading

class RequestForgeAddon:
    """
    Main MITM addon for RequestForge proxy functionality.
    Handles request/response interception, logging, and modification.
    """
    
    def __init__(self):
        self.request_count = 0
        self.intercepted_flows = {}
        self.response_callbacks = {}
        self.filters = {
            'url_pattern': None,
            'status_code': None,
            'content_type': None,
            'exclude_domains': [],
            'exclude_status': [304, 204],  # Exclude not modified, no content
        }
        self.request_history = []
        self.max_history = 1000
        
    def load(self, loader):
        """Called when addon is loaded."""
        loader.add_option(
            "export_file",
            Optional[str],
            None,
            "Path to export intercepted flows"
        )
        self.websocket_callback = None
    
    def request(self, flow: http.HTTPFlow) -> None:
        """
        Intercept outgoing requests.
        Apply filters, logging, and potential modifications.
        """
        self.request_count += 1
        
        # Check filters
        if self._should_skip_flow(flow):
            return
        
        flow_data = self._serialize_flow(flow, include_body=True)
        flow_id = self._generate_flow_id(flow)
        flow_data['id'] = flow_id
        flow_data['timestamp'] = datetime.utcnow().isoformat()
        flow_data['request_count'] = self.request_count
        
        # Store in history
        self.intercepted_flows[flow_id] = flow
        self._add_to_history(flow_data)
        
        # Log to console
        self._log_request(flow, flow_id)
        
        # Send to Flask backend via HTTP (non-blocking)
        threading.Thread(
            target=self._send_to_flask,
            args=('new_request', flow_data),
            daemon=True
        ).start()
    
    def _send_to_flask(self, event_type: str, data: Dict[str, Any]) -> None:
        """Send event to Flask backend."""
        try:
            print(f"[PROXY] Attempting to send {event_type} to Flask...")
            response = requests.post(
                'http://127.0.0.1:5000/api/proxy_event',
                json={'event': event_type, 'data': data},
                timeout=5
            )
            print(f"[PROXY] Response status: {response.status_code}")
            if response.status_code != 200:
                print(f"[PROXY] Error: {response.text}")
        except requests.exceptions.Timeout:
            print(f"[PROXY] TIMEOUT: Flask took too long to respond")
        except requests.exceptions.ConnectionError:
            print(f"[PROXY] CONNECTION ERROR: Cannot reach Flask at 127.0.0.1:5000")
        except Exception as e:
            print(f"[PROXY] ERROR: {type(e).__name__}: {e}")
    
    def response(self, flow: http.HTTPFlow) -> None:
        """
        Intercept responses.
        Log response details and potentially modify response.
        """
        if not self._should_skip_flow(flow):
            flow_id = self._generate_flow_id(flow)
            
            # Update flow with response data
            if flow_id in self.intercepted_flows:
                flow_data = self._serialize_flow(flow, include_body=True)
                self._log_response(flow, flow_id)
                
                response_data = {
                    'id': flow_id,
                    'status_code': flow.response.status_code,
                    'headers': dict(flow.response.headers),
                    'body_length': len(flow.response.content or b''),
                    'content_type': flow.response.headers.get('content-type', 'unknown'),
                    'timestamp': datetime.utcnow().isoformat()
                }
                
                # Send to Flask backend via HTTP (non-blocking)
                threading.Thread(
                    target=self._send_to_flask,
                    args=('new_response', response_data),
                    daemon=True
                ).start()
    
    def modify_request(self, flow: http.HTTPFlow, request_text: str) -> None:
        """
        Modify an intercepted request based on provided raw HTTP text.
        Used by Repeater functionality.
        """
        try:
            # Parse raw HTTP request
            lines = request_text.strip().split('\n')
            request_line = lines[0]
            
            # Parse request line
            parts = request_line.split()
            method = parts[0]
            path = parts[1]
            http_version = parts[2] if len(parts) > 2 else "HTTP/1.1"
            
            # Update flow
            flow.request.method = method
            flow.request.path = path
            
            # Parse and update headers
            headers = {}
            body_start = 0
            for i, line in enumerate(lines[1:], 1):
                if line.strip() == '':
                    body_start = i + 1
                    break
                if ':' in line:
                    key, value = line.split(':', 1)
                    headers[key.strip()] = value.strip()
            
            flow.request.headers.clear()
            for key, value in headers.items():
                flow.request.headers[key] = value
            
            # Update body if present
            if body_start < len(lines):
                body = '\n'.join(lines[body_start:])
                flow.request.content = body.encode()
        except Exception as e:
            ctx.log.error(f"Error modifying request: {e}")
    
    def set_filter(self, filter_type: str, filter_value: Any) -> None:
        """
        Set filters for request interception.
        Supported filters: url_pattern, status_code, content_type, exclude_domains
        """
        if filter_type in self.filters:
            self.filters[filter_type] = filter_value
            ctx.log.info(f"Filter updated: {filter_type} = {filter_value}")
    
    def get_flow_body_decoded(self, flow_id: str) -> Optional[str]:
        """
        Retrieve and decode flow body (handles various encodings).
        """
        if flow_id not in self.intercepted_flows:
            return None
        
        flow = self.intercepted_flows[flow_id]
        content = flow.response.content if flow.response else flow.request.content
        
        if not content:
            return None
        
        # Try to decode
        encodings = ['utf-8', 'latin-1', 'iso-8859-1']
        for encoding in encodings:
            try:
                return content.decode(encoding)
            except:
                continue
        
        # If text decode fails, return base64
        return base64.b64encode(content).decode('utf-8')
    
    def _should_skip_flow(self, flow: http.HTTPFlow) -> bool:
        """Check if flow should be skipped based on filters."""
        # Skip local Flask backend requests (don't intercept proxy_event calls)
        if flow.request.host in ['127.0.0.1', 'localhost'] and flow.request.port == 5000:
            return True
        
        # Check excluded domains
        for domain in self.filters['exclude_domains']:
            if domain in flow.request.host:
                return True
        
        # Check status code filter (for responses)
        if flow.response and flow.response.status_code in self.filters['exclude_status']:
            return True
        
        # Check URL pattern
        if self.filters['url_pattern']:
            import re
            if not re.search(self.filters['url_pattern'], flow.request.pretty_url):
                return True
        
        return False
    
    def _generate_flow_id(self, flow: http.HTTPFlow) -> str:
        """Generate unique ID for flow."""
        content = f"{flow.request.method}{flow.request.pretty_url}{flow.request.content}"
        return hashlib.sha256(content.encode()).hexdigest()[:16]
    
    def _serialize_flow(self, flow: http.HTTPFlow, include_body: bool = False) -> Dict[str, Any]:
        """Convert flow object to serializable dictionary."""
        request_body = None
        response_body = None
        
        if include_body:
            if flow.request.content:
                try:
                    request_body = flow.request.content.decode('utf-8')
                except:
                    request_body = base64.b64encode(flow.request.content).decode('utf-8')
            
            if flow.response and flow.response.content:
                try:
                    response_body = flow.response.content.decode('utf-8')
                except:
                    response_body = f"[Binary content - {len(flow.response.content)} bytes]"
        
        return {
            'request': {
                'method': flow.request.method,
                'url': flow.request.pretty_url,
                'host': flow.request.host,
                'path': flow.request.path,
                'headers': dict(flow.request.headers),
                'query_params': dict(flow.request.query or {}),
                'body': request_body,
                'content_length': len(flow.request.content or b''),
            },
            'response': {
                'status_code': flow.response.status_code if flow.response else None,
                'headers': dict(flow.response.headers) if flow.response else None,
                'body': response_body,
                'content_length': len(flow.response.content or b'') if flow.response else 0,
            } if flow.response else None
        }
    
    def _add_to_history(self, flow_data: Dict[str, Any]) -> None:
        """Add flow to history and maintain max size."""
        self.request_history.append(flow_data)
        if len(self.request_history) > self.max_history:
            self.request_history.pop(0)
    
    def _log_request(self, flow: http.HTTPFlow, flow_id: str) -> None:
        """Log request details."""
        ctx.log.info(
            f"[{flow_id}] {flow.request.method} {flow.request.pretty_url} "
            f"({len(flow.request.content or b'')} bytes)"
        )
    
    def _log_response(self, flow: http.HTTPFlow, flow_id: str) -> None:
        """Log response details."""
        if flow.response:
            ctx.log.info(
                f"[{flow_id}] Response: {flow.response.status_code} "
                f"({len(flow.response.content or b'')} bytes)"
            )


# Create and export addon instance
addons = [RequestForgeAddon()]
