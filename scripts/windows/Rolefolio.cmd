@echo off
setlocal
cd /d "%~dp0"
runtime\node.exe launcher.mjs
if errorlevel 1 pause
