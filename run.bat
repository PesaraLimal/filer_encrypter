@echo off
title PezaAra Web Encryption System Runner
color 0B
echo ==========================================================
echo           PezaAra Web Encryption System Launcher
echo ==========================================================
echo.

:: Ensure working directory is the script directory
cd /d "%~dp0"

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Python is not installed or not in your PATH!
    echo.
    echo [TIP] You can open the system directly by double-clicking 'index.html'.
    echo.
    pause
    exit /b 1
)

echo [INFO] Launching default web browser to http://localhost:8000 ...
start http://localhost:8000

echo [INFO] Starting local Web Server on port 8000...
echo [INFO] To stop the server, close this window or press Ctrl+C in this terminal.
echo.
python -m http.server 8000
