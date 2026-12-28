@echo off
title Build Sela Typing .exe
echo ========================================
echo   Building Sela Typing Windows .exe
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed.
  echo Please install Node.js LTS from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)

echo [1/3] Installing project dependencies...
call npm install
if errorlevel 1 goto :error

echo [2/3] Installing Electron and Electron Builder...
call npm install -D electron electron-builder
if errorlevel 1 goto :error

echo [3/3] Building Windows .exe (NSIS + Portable)...
call npm run dist:win
if errorlevel 1 goto :error

echo.
echo ========================================
echo   SUCCESS! Your .exe files are in:
echo   release\
echo ========================================
explorer release
pause
exit /b 0

:error
echo.
echo [ERROR] Build failed. Check the message above.
pause
exit /b 1
