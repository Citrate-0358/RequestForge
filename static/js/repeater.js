/**
 * Burp Web Clone - Repeater Module
 * Advanced request editing and resending functionality
 */

const RepeaterUtils = {
    /**
     * Parse raw HTTP request
     */
    parseRawRequest(rawText) {
        const lines = rawText.trim().split('\n');
        const requestLine = lines[0].split(/\s+/);
        
        const request = {
            method: requestLine[0],
            path: requestLine[1],
            version: requestLine[2] || 'HTTP/1.1',
            headers: {},
            body: ''
        };
        
        let bodyStart = 1;
        for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim() === '') {
                bodyStart = i + 1;
                break;
            }
            
            const [key, value] = lines[i].split(':', 2);
            if (key && value) {
                request.headers[key.trim()] = value.trim();
            }
        }
        
        request.body = lines.slice(bodyStart).join('\n');
        return request;
    },
    
    /**
     * Format raw request
     */
    formatRawRequest(method, path, version, headers, body) {
        let raw = `${method} ${path} ${version}\r\n`;
        
        for (const [key, value] of Object.entries(headers)) {
            raw += `${key}: ${value}\r\n`;
        }
        
        raw += '\r\n';
        if (body) {
            raw += body;
        }
        
        return raw;
    },
    
    /**
     * Auto-add Content-Length header
     */
    autoSetContentLength(headers, body) {
        if (body) {
            headers['Content-Length'] = Buffer.byteLength(body, 'utf8').toString();
        }
        return headers;
    },
    
    /**
     * Add authentication header
     */
    addBasicAuth(headers, username, password) {
        const credentials = btoa(`${username}:${password}`);
        headers['Authorization'] = `Basic ${credentials}`;
        return headers;
    },
    
    /**
     * Add Bearer token
     */
    addBearerToken(headers, token) {
        headers['Authorization'] = `Bearer ${token}`;
        return headers;
    },
    
    /**
     * Add custom header
     */
    addCustomHeader(headers, key, value) {
        headers[key] = value;
        return headers;
    },
    
    /**
     * Remove header
     */
    removeHeader(headers, key) {
        delete headers[key];
        return headers;
    },
    
    /**
     * Bulk replace in request
     */
    bulkReplace(text, replacements) {
        let result = text;
        for (const [find, replace] of Object.entries(replacements)) {
            result = result.replace(new RegExp(find, 'g'), replace);
        }
        return result;
    }
};

// Load from history function
function loadRequestToRepeater(requestId) {
    if (!appState.interceptedFlows[requestId]) {
        showToast('Request not found', 'error');
        return;
    }
    
    const req = appState.interceptedFlows[requestId];
    
    // Set method and URL
    document.getElementById('repeater-method').value = req.request.method;
    document.getElementById('repeater-url').value = req.request.url;
    
    // Set headers
    document.getElementById('repeater-headers').value = 
        JSON.stringify(req.request.headers, null, 2);
    
    // Set body
    document.getElementById('repeater-body').value = req.request.body || '';
    
    // Switch to repeater tab
    document.querySelector('[data-tab="repeater"]').click();
    
    showToast('Request loaded in Repeater', 'success');
}

// Add context menu for loading to repeater
document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.request-item')) {
        e.preventDefault();
        const item = e.target.closest('.request-item');
        const req = JSON.parse(item.dataset.request);
        loadRequestToRepeater(req.id);
    }
});

// Double-click to load to repeater
document.addEventListener('dblclick', (e) => {
    if (e.target.closest('.request-item')) {
        const item = e.target.closest('.request-item');
        const req = JSON.parse(item.dataset.request);
        loadRequestToRepeater(req.id);
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+G: Go to Repeater
    if (e.ctrlKey && e.key === 'g') {
        e.preventDefault();
        if (appState.selectedRequest) {
            loadRequestToRepeater(appState.selectedRequest.id);
        }
    }
    
    // Ctrl+R: Send request in repeater
    if (e.ctrlKey && e.key === 'r' && document.getElementById('repeater-tab').classList.contains('active')) {
        e.preventDefault();
        sendRepeatRequest();
    }
});
