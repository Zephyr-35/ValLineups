@echo off
chcp 65001 >nul
cd /d %~dp0
where pwsh >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish.ps1"
) else (
  pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish.ps1"
)
