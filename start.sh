#!/bin/bash
# RequestForge - Advanced HTTP Interceptor (Startup Script for Unix-like Systems)

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$SCRIPT_DIR/venv"
PROXY_PORT=${PROXY_PORT:-8080}
FLASK_PORT=${FLASK_PORT:-5000}

# Functions
print_banner() {
    echo -e "${BLUE}"
    echo "┌─────────────────────────────────────┐"
    echo "│   🔥 RequestForge - Startup         │"
    echo "└─────────────────────────────────────┘"
    echo -e "${NC}"
}

print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_info() {
    echo -e "${BLUE}[ℹ]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

check_python() {
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 not found. Please install Python 3.8 or higher."
        exit 1
    fi
    
    PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
    print_status "Python $PYTHON_VERSION found"
}

check_venv() {
    if [ ! -d "$VENV_DIR" ]; then
        print_info "Creating virtual environment..."
        python3 -m venv "$VENV_DIR"
        print_status "Virtual environment created"
    fi
}

activate_venv() {
    source "$VENV_DIR/bin/activate"
    print_status "Virtual environment activated"
}

install_dependencies() {
    if [ ! -f "$VENV_DIR/bin/pip" ]; then
        print_error "Virtual environment not properly initialized"
        exit 1
    fi
    
    print_info "Checking dependencies..."
    if "$VENV_DIR/bin/pip" --version > /dev/null 2>&1; then
        "$VENV_DIR/bin/pip" install -q -r requirements.txt 2>/dev/null && \
            print_status "Dependencies installed" || \
            print_warning "Some dependencies may not have installed correctly"
    fi
}

check_certificates() {
    if [ ! -f ".mitmproxy/mitmproxy-ca-cert.pem" ]; then
        print_warning "CA certificate not found"
        print_info "Generating CA certificate..."
        "$VENV_DIR/bin/python" certificates.py generate
        print_status "CA certificate generated"
    else
        print_status "CA certificate found"
    fi
}

start_proxy() {
    print_info "Starting mitmproxy on port $PROXY_PORT..."
    print_info "Command: mitmproxy -s proxy_server.py --listen-host 127.0.0.1 --listen-port $PROXY_PORT"
    echo ""
    "$VENV_DIR/bin/mitmproxy" -s proxy_server.py --listen-host 127.0.0.1 --listen-port $PROXY_PORT &
    PROXY_PID=$!
    print_status "mitmproxy started (PID: $PROXY_PID)"
    sleep 2
}

start_flask() {
    print_info "Starting Flask backend on port $FLASK_PORT..."
    print_info "Command: python flask_app.py"
    echo ""
    "$VENV_DIR/bin/python" flask_app.py &
    FLASK_PID=$!
    print_status "Flask started (PID: $FLASK_PID)"
    sleep 2
}

print_instructions() {
    echo ""
    echo -e "${GREEN}════════════════════════════════════════${NC}"
    echo -e "${GREEN}✓ Startup Complete!${NC}"
    echo -e "${GREEN}════════════════════════════════════════${NC}"
    echo ""
    echo -e "${BLUE}🌐 Web Interface:${NC}"
    echo -e "   http://127.0.0.1:$FLASK_PORT"
    echo ""
    echo -e "${BLUE}🔌 Proxy Configuration:${NC}"
    echo -e "   Host: 127.0.0.1"
    echo -e "   Port: $PROXY_PORT"
    echo ""
    echo -e "${BLUE}📝 Next Steps:${NC}"
    echo -e "   1. Open web interface in browser"
    echo -e "   2. Configure proxy in your browser"
    echo -e "   3. Install CA certificate if needed"
    echo -e "   4. Start browsing to intercept traffic"
    echo ""
    echo -e "${YELLOW}⚠️  Processes Running:${NC}"
    echo -e "   mitmproxy (PID: $PROXY_PID)"
    echo -e "   Flask (PID: $FLASK_PID)"
    echo ""
    echo -e "${YELLOW}⚠️  To Stop:${NC}"
    echo -e "   Press Ctrl+C in each terminal"
    echo -e "   Or run: kill $PROXY_PID $FLASK_PID"
    echo ""
}

cleanup() {
    echo ""
    print_warning "Shutting down services..."
    if [ ! -z "$PROXY_PID" ] && kill -0 $PROXY_PID 2>/dev/null; then
        kill $PROXY_PID 2>/dev/null || true
        print_status "mitmproxy stopped"
    fi
    if [ ! -z "$FLASK_PID" ] && kill -0 $FLASK_PID 2>/dev/null; then
        kill $FLASK_PID 2>/dev/null || true
        print_status "Flask stopped"
    fi
    deactivate 2>/dev/null || true
    echo ""
    print_status "Services stopped"
}

# Main
main() {
    print_banner
    
    # Check prerequisites
    check_python
    check_venv
    activate_venv
    install_dependencies
    check_certificates
    
    # Start services
    echo ""
    print_info "Starting services..."
    echo ""
    
    start_proxy &
    start_flask &
    
    print_instructions
    
    # Wait and handle signals
    trap cleanup EXIT INT TERM
    wait
}

# Run main
main "$@"
