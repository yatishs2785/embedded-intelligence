@echo off
setlocal
title Embedded Intelligence - Local Website
rem Keep this file in the repository root, beside the docs folder.
if not exist "%~dp0docs\index.html" (
    echo Website files not found.
    echo Extract or clone the complete repository, then double-click this file.
    pause
    exit /b 1
)
py -3 -c "import http.server" >nul 2>&1
if not errorlevel 1 (
    set "SITE_PYTHON=py -3"
    goto run
)
python -c "import http.server" >nul 2>&1
if not errorlevel 1 (
    set "SITE_PYTHON=python"
    goto run
)
echo Python 3 is required to run this website locally.
echo Install it from https://www.python.org/downloads/windows/
echo Enable "Add Python to PATH" during installation, then try again.
pause
exit /b 1

:run
pushd "%~dp0docs"
if errorlevel 1 (
    echo Unable to open the website folder.
    pause
    exit /b 1
)
echo Starting Embedded Intelligence...
echo Keep this window open while using the website.
echo Close this window to stop the local server.
echo.
rem Bind only to this computer; let Windows select an available port.
%SITE_PYTHON% -u -c "import http.server, threading, webbrowser; server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), http.server.SimpleHTTPRequestHandler); url = 'http://127.0.0.1:' + str(server.server_port) + '/'; print('Open in your browser: ' + url, flush=True); threading.Timer(0.5, lambda: webbrowser.open(url)).start(); server.serve_forever()"
set "SITE_EXIT=%ERRORLEVEL%"
popd
if not "%SITE_EXIT%"=="0" (
    echo.
    echo The server has stopped. If it failed to start, see the message above.
    pause
)
exit /b %SITE_EXIT%
