/**
 * RequestForge - Main Application JavaScript
 * Handles UI interactions, WebSocket communication, and data management
 */

// Global state
const appState = {
    socket: null,
    selectedRequest: null,
    requestList: [],
    interceptedFlows: {},
    isConnected: false,
    requestCount: 0,
    contextMenuRequest: null,  // Store request for context menu actions
    intruderPayloads: []        // Store payloads for Intruder
};

// Storage key
const STORAGE_KEY = 'requestforge_history';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing Burp Web Clone...');
        // Load persisted history first
    loadPersistedHistory();
        // Initialize WebSocket
    initializeSocket();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load initial data
    loadInitialData();
    
    // Start polling for proxy events
    startEventPolling();
});

/**
 * Initialize WebSocket connection
 */
function initializeSocket() {
    const socket = io('http://127.0.0.1:5000', {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
    });
    
    appState.socket = socket;
    
    // Connection events
    socket.on('connect', () => {
        console.log('Connected to server');
        setConnectionStatus(true);
        showToast('Connected to Burp Backend', 'success');
    });
    
    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        setConnectionStatus(false);
        showToast('Disconnected from Burp Backend', 'error');
    });
    
    socket.on('connection_response', (data) => {
        console.log('Server response:', data);
    });
    
    // Proxy events
    socket.on('new_request', (data) => {
        handleNewRequest(data);
    });
    
    socket.on('new_response', (data) => {
        handleNewResponse(data);
    });
    
    socket.on('initial_history', (data) => {
        handleInitialHistory(data);
    });
    
    socket.on('history_cleared', () => {
        appState.requestList = [];
        appState.interceptedFlows = {};
        updateRequestList();
        showToast('History cleared', 'success');
    });
    
    socket.on('filter_applied', (data) => {
        showToast(`Filter applied: ${data.filter}`, 'success');
    });
    
    socket.on('request_modified', (data) => {
        showToast('Request modified successfully', 'success');
    });
}

/**
 * Setup event listeners for UI elements
 */
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('[data-tab]').forEach(button => {
        button.addEventListener('click', switchTab);
    });
    
    // Detail tabs
    document.querySelectorAll('.detail-tab').forEach(button => {
        button.addEventListener('click', switchDetailTab);
    });
    
    // Request list events
    document.addEventListener('click', (e) => {
        if (e.target.closest('.request-item')) {
            selectRequest(e.target.closest('.request-item'));
        }
    });
    
    // Filter events
    document.getElementById('url-filter').addEventListener('input', filterRequests);
    document.getElementById('method-filter').addEventListener('change', filterRequests);
    
    // Action buttons
    document.getElementById('clear-history-btn').addEventListener('click', clearHistory);
    document.getElementById('export-har-btn').addEventListener('click', exportHAR);
    document.getElementById('clear-details-btn').addEventListener('click', clearDetails);
    
    // Detail tabs
    document.querySelectorAll('.detail-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchDetailTab.call(this);
        });
    });
    
    // Decoder events
    setupDecoderEvents();
    
    // Repeater events
    setupRepeaterEvents();
    
    // Intruder events
    setupIntruderEvents();
    
    // Context menu events
    setupContextMenuEvents();
}

/**
 * Load initial data from server
 */
function loadInitialData() {
    const socket = appState.socket;
    
    if (socket && socket.connected) {
        fetch('http://127.0.0.1:5000/api/status')
            .then(response => response.json())
            .then(data => {
                console.log('Server status:', data);
                document.getElementById('request-count').textContent = 
                    `Requests: ${data.total_requests}`;
            })
            .catch(error => console.error('Error loading status:', error));
    }
}

/**
 * Set connection status
 */
function setConnectionStatus(connected) {
    appState.isConnected = connected;
    const indicator = document.getElementById('connection-status');
    const statusText = document.getElementById('status-text');
    
    if (connected) {
        indicator.classList.add('connected');
        statusText.textContent = 'Connected';
    } else {
        indicator.classList.remove('connected');
        statusText.textContent = 'Disconnected';
    }
}

/**
 * Start polling for proxy events
 */
function startEventPolling() {
    console.log('Starting event polling...');
    setInterval(() => {
        fetch('http://127.0.0.1:5000/api/events')
            .then(response => response.json())
            .then(events => {
                if (events && events.length > 0) {
                    console.log(`Received ${events.length} events`);
                    events.forEach(event => {
                        if (event.event === 'new_request') {
                            handleNewRequest(event.data);
                        } else if (event.event === 'new_response') {
                            handleNewResponse(event.data);
                        }
                    });
                }
            })
            .catch(error => console.error('Polling error:', error));
    }, 500); // Poll every 500ms
}

/**
 * Handle new request from WebSocket
 */
function handleNewRequest(data) {
    appState.requestCount++;
    appState.requestList.push(data);
    appState.interceptedFlows[data.id] = data;
    
    document.getElementById('request-count').textContent = 
        `Requests: ${appState.requestCount}`;
    
    updateRequestList();
    saveHistory();  // Persist to localStorage
}

/**
 * Handle new response from WebSocket
 */
function handleNewResponse(data) {
    // Update the flow with response data
    if (appState.interceptedFlows[data.id]) {
        appState.interceptedFlows[data.id].response = {
            status_code: data.status_code,
            headers: data.headers,
            body: data.body,
            content_length: data.body_length
        };
        
        // Refresh display if this request is selected
        if (appState.selectedRequest && appState.selectedRequest.id === data.id) {
            displayRequestDetails(appState.selectedRequest);
        }
    }
}

/**
 * Handle initial history from server
 */
function handleInitialHistory(data) {
    appState.requestList = data.requests || [];
    appState.requestCount = appState.requestList.length;
    
    appState.requestList.forEach(req => {
        appState.interceptedFlows[req.id] = req;
    });
    
    updateRequestList();
}

/**
 * Switch between tabs
 */
function switchTab(e) {
    const tabName = e.target.closest('[data-tab]')?.dataset.tab;
    if (!tabName) return;
    
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    const tab = document.getElementById(`${tabName}-tab`);
    if (tab) {
        tab.classList.add('active');
    }
    
    // Update nav button
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.closest('[data-tab]').classList.add('active');
}

/**
 * Switch detail tabs (Request/Response/Raw)
 */
function switchDetailTab(e) {
    const detailType = e.target.dataset.detail;
    if (!detailType) return;
    
    // Hide all detail content
    document.querySelectorAll('.detail-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Show selected detail
    const content = document.getElementById(`${detailType}-detail`);
    if (content) {
        content.classList.add('active');
    }
    
    // Update active tab
    document.querySelectorAll('.detail-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    e.target.classList.add('active');
}

/**
 * Update request list display
 */
function updateRequestList() {
    const container = document.getElementById('request-list');
    const total = document.getElementById('request-total');
    
    if (appState.requestList.length === 0) {
        container.innerHTML = '<div class="empty-state">No requests intercepted yet</div>';
        return;
    }
    
    total.textContent = appState.requestList.length;
    
    container.innerHTML = appState.requestList
        .slice()
        .reverse()
        .map(req => createRequestItemHTML(req))
        .join('');
}

/**
 * Create HTML for request item
 */
function createRequestItemHTML(req) {
    const timestamp = new Date(req.timestamp).toLocaleTimeString();
    const method = req.request.method;
    const url = new URL(req.request.url).pathname + location.search;
    
    return `
        <div class="request-item" data-id="${req.id}" data-request='${JSON.stringify(req)}'>
            <div>
                <span class="request-method ${method}">${method}</span>
                <span class="request-timestamp">${timestamp}</span>
            </div>
            <div class="request-url">${req.request.host}${url}</div>
        </div>
    `;
}

/**
 * Select and display request details
 */
function selectRequest(element) {
    // Update selection
    document.querySelectorAll('.request-item').forEach(item => {
        item.classList.remove('active');
    });
    element.classList.add('active');
    
    const req = JSON.parse(element.dataset.request);
    appState.selectedRequest = req;
    
    displayRequestDetails(req);
}

/**
 * Display request details in right pane
 */
function displayRequestDetails(req) {
    // Show request details
    const noSelection = document.getElementById('no-selection');
    const detailsContent = document.getElementById('request-details-content');
    
    if (noSelection) noSelection.style.display = 'none';
    if (detailsContent) detailsContent.style.display = 'block';
    
    // Method and URL
    document.getElementById('detail-method').textContent = req.request.method;
    document.getElementById('detail-method').className = `method-badge ${req.request.method}`;
    document.getElementById('detail-url').textContent = req.request.url;
    
    // Request headers
    const headersTable = document.getElementById('request-headers');
    headersTable.innerHTML = Object.entries(req.request.headers)
        .map(([key, value]) => `
            <tr>
                <td>${key}</td>
                <td>${value}</td>
            </tr>
        `)
        .join('');
    
    // Request body
    const bodyBlock = document.getElementById('request-body');
    if (req.request.body) {
        try {
            const parsed = JSON.parse(req.request.body);
            bodyBlock.querySelector('pre').textContent = JSON.stringify(parsed, null, 2);
        } catch {
            bodyBlock.querySelector('pre').textContent = req.request.body;
        }
    } else {
        bodyBlock.querySelector('pre').textContent = '(empty)';
    }
    
    // Query parameters
    const paramsTable = document.getElementById('query-params');
    const params = req.request.query_params || {};
    paramsTable.innerHTML = Object.entries(params)
        .map(([key, value]) => `
            <tr>
                <td>${key}</td>
                <td>${value}</td>
            </tr>
        `)
        .join('');
    
    // Display response if available
    displayResponseDetails(req);
}

/**
 * Display response details
 */
function displayResponseDetails(req) {
    if (!req.response) {
        document.getElementById('no-response').style.display = 'flex';
        document.getElementById('response-details-content').style.display = 'none';
        return;
    }
    
    document.getElementById('no-response').style.display = 'none';
    document.getElementById('response-details-content').style.display = 'block';
    
    // Status
    const statusCode = req.response.status_code;
    const statusBadge = document.getElementById('detail-status');
    statusBadge.textContent = statusCode;
    statusBadge.className = `status-badge ${statusCode < 400 ? 'success' : 'error'}`;
    
    // Response headers
    const respHeaders = document.getElementById('response-headers');
    respHeaders.innerHTML = Object.entries(req.response.headers || {})
        .map(([key, value]) => `
            <tr>
                <td>${key}</td>
                <td>${value}</td>
            </tr>
        `)
        .join('');
    
    // Response body
    if (req.response.body) {
        const bodyBlock = document.getElementById('response-body');
        try {
            const parsed = JSON.parse(req.response.body);
            bodyBlock.querySelector('pre').textContent = JSON.stringify(parsed, null, 2);
        } catch {
            bodyBlock.querySelector('pre').textContent = 
                req.response.body.substring(0, 1000) + 
                (req.response.body.length > 1000 ? '...\n[Content truncated]' : '');
        }
    }
    
    // Display raw request
    displayRawRequest(req);
}

/**
 * Display raw HTTP request format
 */
function displayRawRequest(req) {
    const rawText = `${req.request.method} ${req.request.path} HTTP/1.1\r
Host: ${req.request.host}\r
${Object.entries(req.request.headers)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\r\n')}\r
\r
${req.request.body || ''}`;

    document.getElementById('raw-request-text').value = rawText;
}

/**
 * Clear request details
 */
function clearDetails() {
    appState.selectedRequest = null;
    document.querySelectorAll('.request-item').forEach(item => {
        item.classList.remove('active');
    });
    document.getElementById('no-selection').style.display = 'flex';
    document.getElementById('request-details-content').style.display = 'none';
}

/**
 * Filter requests
 */
function filterRequests() {
    const urlFilter = document.getElementById('url-filter').value.toLowerCase();
    const methodFilter = document.getElementById('method-filter').value;
    
    const filtered = appState.requestList.filter(req => {
        const urlMatch = req.request.url.toLowerCase().includes(urlFilter);
        const methodMatch = !methodFilter || req.request.method === methodFilter;
        return urlMatch && methodMatch;
    });
    
    const container = document.getElementById('request-list');
    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state">No requests match filters</div>';
        return;
    }
    
    container.innerHTML = filtered
        .slice()
        .reverse()
        .map(req => createRequestItemHTML(req))
        .join('');
}

/**
 * Clear all history
 */
function clearHistory() {
    if (confirm('Are you sure you want to clear all intercepted requests?')) {
        appState.requestList = [];
        appState.interceptedFlows = {};
        appState.requestCount = 0;
        appState.selectedRequest = null;
        
        // Clear localStorage
        localStorage.removeItem(STORAGE_KEY);
        
        // Update UI
        document.getElementById('request-count').textContent = 'Requests: 0';
        updateRequestList();
        
        const detailsContent = document.getElementById('request-details-content');
        const noSelection = document.getElementById('no-selection');
        if (detailsContent) detailsContent.style.display = 'none';
        if (noSelection) noSelection.style.display = 'flex';
        
        console.log('[STORAGE] History cleared');
        showToast('✓ History cleared', 'success');
    }
}

/**
 * Export as HAR file
 */
function exportHAR() {
    appState.socket.emit('export_har');
    
    setTimeout(() => {
        fetch('http://127.0.0.1:5000/api/requests')
            .then(response => response.json())
            .then(requests => {
                const harData = {
                    log: {
                        version: '1.2',
                        creator: {
                            name: 'Burp Web Clone',
                            version: '1.0'
                        },
                        entries: requests.map(req => ({
                            startedDateTime: req.timestamp,
                            time: 0,
                            request: {
                                method: req.request.method,
                                url: req.request.url,
                                httpVersion: 'HTTP/1.1',
                                headers: Object.entries(req.request.headers || {})
                                    .map(([name, value]) => ({ name, value })),
                            },
                            response: req.response ? {
                                status: req.response.status_code,
                                statusText: 'OK',
                                headers: Object.entries(req.response.headers || {})
                                    .map(([name, value]) => ({ name, value })),
                            } : {},
                            cache: {},
                            timings: {}
                        }))
                    }
                };
                
                const blob = new Blob([JSON.stringify(harData, null, 2)], {
                    type: 'application/json'
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `burp-export-${new Date().toISOString()}.har`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                showToast('HAR file exported successfully', 'success');
            })
            .catch(error => {
                console.error('Export error:', error);
                showToast('Error exporting HAR file', 'error');
            });
    }, 500);
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

/**
 * Setup decoder events
 */
function setupDecoderEvents() {
    // Base64
    document.getElementById('base64-encode-btn').addEventListener('click', () => {
        const input = document.getElementById('base64-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/base64/encode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            document.getElementById('base64-output').querySelector('pre').textContent = data.result;
        });
    });
    
    document.getElementById('base64-decode-btn').addEventListener('click', () => {
        const input = document.getElementById('base64-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/base64/decode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            if (data.error) {
                document.getElementById('base64-output').querySelector('pre').textContent = data.error;
            } else {
                document.getElementById('base64-output').querySelector('pre').textContent = data.result;
            }
        });
    });
    
    // URL
    document.getElementById('url-encode-btn').addEventListener('click', () => {
        const input = document.getElementById('url-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/url/encode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            document.getElementById('url-output').querySelector('pre').textContent = data.result;
        });
    });
    
    document.getElementById('url-decode-btn').addEventListener('click', () => {
        const input = document.getElementById('url-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/url/decode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            document.getElementById('url-output').querySelector('pre').textContent = data.result;
        });
    });
    
    // Hex
    document.getElementById('hex-encode-btn').addEventListener('click', () => {
        const input = document.getElementById('hex-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/hex/encode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            document.getElementById('hex-output').querySelector('pre').textContent = data.result;
        });
    });
    
    document.getElementById('hex-decode-btn').addEventListener('click', () => {
        const input = document.getElementById('hex-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/hex/decode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            if (data.error) {
                document.getElementById('hex-output').querySelector('pre').textContent = data.error;
            } else {
                document.getElementById('hex-output').querySelector('pre').textContent = data.result;
            }
        });
    });
    
    // JWT
    document.getElementById('jwt-decode-btn').addEventListener('click', () => {
        const input = document.getElementById('jwt-input').value;
        fetch('http://127.0.0.1:5000/api/decoder/jwt/decode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        })
        .then(r => r.json())
        .then(data => {
            if (data.error) {
                showToast(data.error, 'error');
            } else {
                document.getElementById('jwt-header').querySelector('pre').textContent = 
                    JSON.stringify(data.header, null, 2);
                document.getElementById('jwt-payload').querySelector('pre').textContent = 
                    JSON.stringify(data.payload, null, 2);
                document.getElementById('jwt-signature').querySelector('pre').textContent = data.signature;
            }
        });
    });
    
    // Decoder button clicks
    document.querySelectorAll('.decoder-button').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.decoder-button').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.decoder-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const decoder = btn.dataset.decoder;
            document.getElementById(`${decoder}-decoder`).classList.add('active');
        });
    });
}

/**
 * Setup repeater events
 */
function setupRepeaterEvents() {
    document.getElementById('send-request-btn').addEventListener('click', sendRepeatRequest);
}

/**
 * Send request from repeater
 */
function sendRepeatRequest() {
    const url = document.getElementById('repeater-url').value;
    const method = document.getElementById('repeater-method').value;
    const headersText = document.getElementById('repeater-headers').value;
    const body = document.getElementById('repeater-body').value;
    
    if (!url) {
        showToast('Please enter a URL', 'warning');
        return;
    }
    
    let headers = {};
    try {
        if (headersText) {
            headers = JSON.parse(headersText);
        }
    } catch (e) {
        showToast('Invalid JSON in headers', 'error');
        return;
    }
    
    // Send request
    fetch('http://127.0.0.1:5000/api/repeater/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            url,
            method,
            headers,
            body: body || null
        })
    })
    .then(response => {
        console.log('[REPEATER] Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
        
        return response.json();
    })
    .then(data => {
        console.log('[REPEATER] Response data:', data);
        
        if (data.error) {
            showToast('❌ ' + data.error, 'error');
        } else {
            // Display response
            document.getElementById('repeater-response').style.display = 'none';
            document.getElementById('response-content').style.display = 'block';
            
            document.getElementById('repeater-status').textContent = data.status_code;
            document.getElementById('repeater-status').className = 
                `status-badge ${data.status_code < 400 ? 'success' : 'error'}`;
            document.getElementById('repeater-size').textContent = data.size;
            document.getElementById('repeater-response-time').textContent = '0ms';
            
            // Headers
            const headersTable = document.getElementById('repeater-headers-display');
            headersTable.innerHTML = Object.entries(data.headers)
                .map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`)
                .join('');
            
            // Body
            try {
                const parsed = JSON.parse(data.body);
                document.getElementById('repeater-body-display').textContent = 
                    JSON.stringify(parsed, null, 2);
            } catch {
                document.getElementById('repeater-body-display').textContent = data.body;
            }
            
            showToast('✓ Request sent successfully', 'success');
        }
    })
    .catch(error => {
        console.error('[REPEATER] Error:', error);
        showToast('❌ ' + error.message, 'error');
    });
}

/**
 * Setup context menu events
 */
function setupContextMenuEvents() {
    const contextMenu = document.getElementById('context-menu');
    
    if (!contextMenu) {
        console.error('Context menu element not found!');
        return;
    }
    
    // Show context menu on right-click on request items (delegate event)
    document.addEventListener('contextmenu', (e) => {
        const requestItem = e.target.closest('.request-item');
        if (requestItem && requestItem.dataset.request) {
            e.preventDefault();
            
            try {
                const request = JSON.parse(requestItem.dataset.request);
                appState.contextMenuRequest = request;
                
                // Position menu at cursor with small offset
                contextMenu.style.left = (e.clientX + 5) + 'px';
                contextMenu.style.top = (e.clientY + 5) + 'px';
                contextMenu.classList.add('visible');
                
                console.log('[CONTEXT-MENU] Showing for request:', request.id);
            } catch (err) {
                console.error('[CONTEXT-MENU] Failed to parse request:', err);
            }
        }
    });
    
    // Hide context menu on any click outside it
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#context-menu')) {
            contextMenu.classList.remove('visible');
        }
    });
    
    // Handle context menu item clicks with event delegation
    contextMenu.addEventListener('click', (e) => {
        const menuItem = e.target.closest('.context-menu-item');
        if (!menuItem) return;
        
        const action = menuItem.dataset.action;
        const request = appState.contextMenuRequest;
        
        console.log('[CONTEXT-MENU] Action triggered:', action, 'Request:', request?.id);
        
        if (request) {
            switch(action) {
                case 'send-to-repeater':
                    sendToRepeater(request);
                    showToast('✓ Loaded in Repeater', 'success');
                    break;
                case 'send-to-decoder':
                    sendToDecoder(request);
                    showToast('✓ Loaded in Decoder', 'success');
                    break;
                case 'copy-url':
                    copyToClipboard(request.request.url);
                    showToast('✓ URL copied', 'success');
                    break;
                case 'copy-as-curl':
                    copyCurl(request);
                    showToast('✓ cURL copied', 'success');
                    break;
            }
        } else {
            showToast('⚠ No request selected', 'error');
        }
        
        contextMenu.classList.remove('visible');
    });
    
    console.log('[CONTEXT-MENU] Setup complete');

/**
 * Send request to Repeater
 */
function sendToRepeater(request) {
    // Switch to Repeater tab
    document.querySelector('[data-tab="repeater"]').click();
    
    // Fill in the form
    document.getElementById('repeater-method').value = request.request.method;
    document.getElementById('repeater-url').value = request.request.url;
    
    // Headers
    const headers = request.request.headers || {};
    document.getElementById('repeater-headers').value = JSON.stringify(headers, null, 2);
    
    // Body
    document.getElementById('repeater-body').value = request.request.body || '';
    
    showToast('Request loaded in Repeater', 'info');
}

/**
 * Send request body to Decoder
 */
function sendToDecoder(request) {
    // Switch to Decoder tab
    document.querySelector('[data-tab="decoder"]').click();
    
    // Switch to Base64 decoder as default
    if (request.request.body) {
        document.getElementById('base64-input').value = request.request.body;
        
        // Click on base64 decoder
        document.querySelector('[data-decoder="base64"]').click();
        
        showToast('Request body loaded in Decoder', 'info');
    } else {
        showToast('No request body to decode', 'warning');
    }
}

/**
 * Setup Intruder tool events
 */
function setupIntruderEvents() {
    const startBtn = document.getElementById('intruder-start-btn');
    if (!startBtn) return;
    
    startBtn.addEventListener('click', async () => {
        await runIntruderAttack();
    });
}

/**
 * Run Intruder attack with payloads
 */
async function runIntruderAttack() {
    const method = document.getElementById('intruder-method').value;
    const url = document.getElementById('intruder-url').value;
    const position = document.getElementById('intruder-position').value;
    const paramName = document.getElementById('intruder-param-name').value;
    const payloadsText = document.getElementById('intruder-payloads').value;
    
    if (!url || !paramName || !payloadsText) {
        showToast('⚠ Fill in URL, parameter name, and payloads', 'error');
        return;
    }
    
    const payloads = payloadsText.split('\n').filter(p => p.trim());
    if (payloads.length === 0) {
        showToast('⚠ No payloads provided', 'error');
        return;
    }
    
    console.log('[INTRUDER] Starting attack:', {method, url, position, paramName, payloads: payloads.length});
    
    const results = [];
    const resultsContainer = document.getElementById('intruder-results');
    const resultCount = document.getElementById('intruder-result-count');
    
    // Clear previous results
    resultsContainer.innerHTML = '';
    resultCount.textContent = '0';
    
    showToast(`⚔ Starting attack with ${payloads.length} payloads...`, 'info');
    
    // Send each payload
    for (let i = 0; i < payloads.length; i++) {
        const payload = payloads[i].trim();
        
        try {
            // Build request with payload
            let targetUrl = url;
            const headers = { 'Content-Type': 'application/json' };
            let body = '';
            
            // Inject payload based on position
            if (position === 'query') {
                const separator = targetUrl.includes('?') ? '&' : '?';
                targetUrl += separator + paramName + '=' + encodeURIComponent(payload);
            } else if (position === 'body') {
                body = JSON.stringify({ [paramName]: payload });
            } else if (position === 'header') {
                headers[paramName] = payload;
            } else if (position === 'path') {
                targetUrl = targetUrl.replace('{' + paramName + '}', payload);
            }
            
            // Send request
            const response = await fetch('http://127.0.0.1:5000/api/repeater/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: method,
                    url: targetUrl,
                    headers: headers,
                    body: body
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            const result = {
                payload: payload,
                status: data.status_code || 'N/A',
                length: data.size || 0,
                time: 0
            };
            
            results.push(result);
            
            // Update UI
            const resultHTML = `
                <div class="intruder-result-item" style="padding: 10px; border-bottom: 1px solid var(--border-color); display: grid; grid-template-columns: 1fr 80px 80px; gap: 10px; align-items: center;">
                    <div>
                        <strong>${i + 1}.</strong> <code>${payload}</code>
                    </div>
                    <div style="text-align: center;">
                        <span class="status-badge ${data.status_code >= 200 && data.status_code < 300 ? 'success' : 'error'}">${result.status}</span>
                    </div>
                    <div style="text-align: right; font-size: 12px; color: var(--text-light);">
                        ${result.length} bytes
                    </div>
                </div>
            `;
            
            resultsContainer.innerHTML += resultHTML;
            resultCount.textContent = results.length;
            
            console.log('[INTRUDER] Payload', i + 1, '✓', result.status);
        } catch (err) {
            console.error('[INTRUDER] Error with payload', i + 1, ':', err);
            const errorHTML = `
                <div class="intruder-result-item" style="padding: 10px; border-bottom: 1px solid var(--border-color); color: var(--danger-color);">
                    <strong>${i + 1}.</strong> <code>${payload}</code> - ERROR: ${err.message}
                </div>
            `;
            resultsContainer.innerHTML += errorHTML;
        }
        
        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    showToast(`✓ Attack complete! ${results.length} requests sent`, 'success');
    console.log('[INTRUDER] Attack complete:', results);
}

/**
 * Copy text to clipboard
 */
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Failed to copy to clipboard', 'error');
    });
}

/**
 * Generate and copy cURL command
 */
function copyCurl(request) {
    const method = request.request.method;
    const url = request.request.url;
    const headers = request.request.headers || {};
    const body = request.request.body;
    
    let curlCmd = `curl -X ${method} '${url}'`;
    
    // Add headers
    Object.entries(headers).forEach(([key, value]) => {
        // Escape single quotes in values
        const escapedValue = String(value).replace(/'/g, "'\\''");
        curlCmd += ` -H '${key}: ${escapedValue}'`;
    });
    
    // Add body if present
    if (body) {
        const escapedBody = String(body).replace(/'/g, "'\\''");
        curlCmd += ` -d '${escapedBody}'`;
    }
    
    copyToClipboard(curlCmd);
}

/**
 * Save request history to localStorage
 */
function saveHistory() {
    try {
        const historyData = {
            timestamp: new Date().toISOString(),
            requests: appState.requestList,
            flows: appState.interceptedFlows,
            count: appState.requestCount
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(historyData));
        console.log('[STORAGE] Saved history:', appState.requestList.length, 'requests');
    } catch (err) {
        console.error('[STORAGE] Failed to save:', err);
    }
}

/**
 * Load persisted history from localStorage on page load
 */
function loadPersistedHistory() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            appState.requestList = data.requests || [];
            appState.interceptedFlows = data.flows || {};
            appState.requestCount = data.count || appState.requestList.length;
            
            console.log('[STORAGE] Loaded history:', appState.requestCount, 'requests');
            
            // Update counter if element exists
            const counter = document.getElementById('request-count');
            if (counter) {
                counter.textContent = `Requests: ${appState.requestCount}`;
            }
            
            return true;
        }
    } catch (err) {
        console.error('[STORAGE] Failed to load:', err);
        // Clear corrupted storage
        localStorage.removeItem(STORAGE_KEY);
    }
    
    return false;
}
