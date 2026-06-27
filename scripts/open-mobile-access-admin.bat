@echo off
net session >nul 2>&1
if %errorLevel% neq 0 (
  echo Behover administratore - startar om med hogre behorighet...
  powershell -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0open-mobile-access.ps1"
pause
