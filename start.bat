@echo off
REM RequestForge - Advanced HTTP Interceptor (Startup Script for Windows)

setlocal enabledelayedexpansion

REM Configuration
set SCRIPT_DIR=%~dp0
set VENV_DIR=%SCRIPT_DIR%venv
set PROXY_PORT=8080
set FLASK_PORT=5000
set PYTHON_EXE=python
set PIP_EXE=pip

REM Colors (using ANSI codes)
set GREEN=[92m
set RED=[91m
set YELLOW=[93m
set BLUE=[94m
set NC=[0m

REM Functions
:check_python
echo.
echo Checking Python installation...
%PYTHON_EXE% --version >nul 2>&1
if %errorlevel% neq 0 (
    echo %RED%[X] Python not found. Please install Python 3.8+ and add it to PATH.%NC%
    exit /b 1
)
for /f "tokens=2" %%i in ('%PYTHON_EXE% --version 2^>^&1') do set PYTHON_VERSION=%%i
echo %GREEN%[OK]%NC% Python %PYTHON_VERSION% found
goto :check_venv

:check_venv
echo.
echo Checking virtual environment...
if not exist "%VENV_DIR%" (
    echo %YELLOW%[!] Creating virtual environment...%NC%
    %PYTHON_EXE% -m venv "%VENV_DIR%"
    echo %GREEN%[OK]%NC% Virtual environment created
) else (
    echo %GREEN%[OK]%NC% Virtual environment found
)
goto :install_deps

:install_deps
echo.
echo Checking dependencies...
"%VENV_DIR%\Scripts\pip.exe" show mitmproxy >nul 2>&1
if %errorlevel% neq 0 (
    echo %YELLOW%[!] Installing dependencies... (this may take a minute)%NC%
    "%VENV_DIR%\Scripts\pip.exe" install -q -r requirements.txt
    if %errorlevel% neq 0 (
        echo %YELLOW%[!] Some dependencies may not have installed correctly%NC%
    )
)
echo %GREEN%[OK]%NC% Dependencies checked
goto :check_certs

:check_certs
echo.
echo Checking CA certificate...
if not exist ".mitmproxy\mitmproxy-ca-cert.pem" (
    echo %YELLOW%[!] CA certificate not found%NC%
    echo %BLUE%[i]%NC% Generating CA certificate...
    "%VENV_DIR%\Scripts\python.exe" certificates.py generate
    echo %GREEN%[OK]%NC% CA certificate generated
) else (
    echo %GREEN%[OK]%NC% CA certificate found
)
goto :start_services

REM Start Services
:start_services
echo.
echo %BLUE%════════════════════════════════════════%NC%
echo %BLUE%[i] Starting Services%NC%
echo %BLUE%════════════════════════════════════════%NC%
echo.

REM Create separate windows for each service
echo %BLUE%[i]%NC% Starting mitmproxy on port %PROXY_PORT%...
start "Burp Web Clone - Proxy (mitmproxy)" cmd /k "%VENV_DIR%\Scripts\mitmproxy.exe -s proxy_server.py --listen-host 127.0.0.1 --listen-port %PROXY_PORT%"
timeout /t 2 /nobreak

echo %BLUE%[i]%NC% Starting Flask backend on port %FLASK_PORT%...
start "Burp Web Clone - Backend (Flask)" cmd /k "%VENV_DIR%\Scripts\python.exe flask_app.py"
timeout /t 2 /nobreak

goto :print_info

:print_info
echo.
echo %GREEN%════════════════════════════════════════%NC%
echo %GREEN%[OK] Startup Complete!%NC%
echo %GREEN%════════════════════════════════════════%NC%
echo.
echo %BLUE%[+] Web Interface:%NC%
echo    http://127.0.0.1:%FLASK_PORT%
echo.
echo %BLUE%[+] Proxy Configuration:%NC%
echo    Host: 127.0.0.1
echo    Port: %PROXY_PORT%
echo.
echo %BLUE%[+] Next Steps:%NC%
echo    1. Open http://127.0.0.1:%FLASK_PORT% in your browser
echo    2. Configure proxy in your browser settings
echo    3. Install CA certificate if needed (python certificates.py install)
echo    4. Start browsing to intercept traffic
echo.
echo %YELLOW%[!] Services Running:%NC%
echo    - mitmproxy (check: netstat -an ^| find ":%PROXY_PORT%")
echo    - Flask (check: netstat -an ^| find ":%FLASK_PORT%")
echo.
echo %YELLOW%[!] To Stop:%NC%
echo    Close the service windows or press Ctrl+C in each window
echo.
echo %BLUE%════════════════════════════════════════%NC%
echo.

REM Keep this window open
cmd /k

goto :end

:end
endlocal
pause
