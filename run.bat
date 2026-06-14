@echo off
title HomeSafe Server

:: Check if dependencies are already downloaded
if not exist js\react.production.min.js (
    echo React dependencies not found. Downloading them now...
    python download_deps.py
)

:: Check if server is already running on port 8001
netstat -ano | findstr LISTENING | findstr :8001 >nul 2>&1
if %errorlevel% equ 0 (
    echo HomeSafe server is already running. Opening app window...
    start msedge --app=http://localhost:8001 --window-size=500,850
    exit /b
)

:: Find python command
set PYTHON_CMD=python
python --version >nul 2>&1
if %errorlevel% equ 0 goto :found

set PYTHON_CMD=py
py --version >nul 2>&1
if %errorlevel% equ 0 goto :found

echo Python is not installed or not in PATH. Please install Python to run HomeSafe.
pause
exit /b

:found
echo Starting HomeSafe in App Mode...
start msedge --app=http://localhost:8001 --window-size=500,850

echo Starting local web server on http://localhost:8001...
%PYTHON_CMD% -m http.server 8001
