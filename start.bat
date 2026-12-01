@echo off
title GrievanceIQ Backend + Database Server
echo Starting GrievanceIQ local server...
start "" "http://localhost:8000/landing.html"
powershell -ExecutionPolicy Bypass -File "%~dp0start_server.ps1"
pause
