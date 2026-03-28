@echo off
REM RequestForge - Advanced HTTP Interceptor (Installation Script for Windows)

echo.
echo ==========================================
echo  RequestForge - Setup Script
echo ==========================================
echo.

REM Create virtual environment with upgraded pip/setuptools
echo [1/4] Creating virtual environment...
python -m venv venv --upgrade-deps
if %errorlevel% neq 0 (
    echo ERROR: Failed to create virtual environment
    echo Make sure Python is installed and in your PATH
    pause
    exit /b 1
)
echo [OK] Virtual environment created

REM Activate virtual environment
echo.
echo [2/4] Activating virtual environment...
call .\venv\Scripts\activate.bat
if %errorlevel% neq 0 (
    echo ERROR: Failed to activate virtual environment
    pause
    exit /b 1
)
echo [OK] Virtual environment activated

REM Install dependencies
echo.
echo [3/4] Installing dependencies...
echo (This may take a few minutes on first run)
pip install --upgrade pip setuptools wheel >nul 2>&1
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo WARNING: Some dependencies may not have installed properly
    echo Try: pip install -r requirements.txt
) else (
    echo [OK] Dependencies installed successfully
)

REM Generate CA certificate
echo.
echo [4/4] Generating CA Certificate...
python certificates.py generate
if %errorlevel% neq 0 (
    echo WARNING: Could not generate certificate automatically
    echo Run: python certificates.py generate
)
echo [OK] Certificate generated

REM Summary
echo.
echo ==========================================
echo  Setup Complete!
echo ==========================================
echo.
echo Next steps:
echo   1. Install CA certificate (requires admin):
echo      python certificates.py install
echo.
echo   2. Start the services:
echo      Run: start.bat
echo.
echo   3. Or start manually:
echo      Terminal 1: mitmproxy -s proxy_server.py --listen-host 127.0.0.1 --listen-port 8080
echo      Terminal 2: python flask_app.py
echo.
echo   4. Open browser: http://127.0.0.1:5000
echo.
echo See QUICKSTART.md for more details.
echo.
pause
