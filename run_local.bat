@echo off
setlocal
title IoT Club - Local Server

cd /d "%~dp0"

echo ========================================================
echo          IoT Club - Web Design Local Launcher
echo ========================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not found in your PATH.
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo [INFO] Dependencies not found. Installing packages...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
)

echo [INFO] Starting Vite development server...
echo [INFO] Opening http://127.0.0.1:5173 in your default browser...
echo.

start "" "http://127.0.0.1:5173/"

call npm run dev -- --host 127.0.0.1 --port 5173

if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Server stopped with error code %ERRORLEVEL%.
    pause
)

