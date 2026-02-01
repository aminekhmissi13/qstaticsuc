@echo off
echo Starting DataViz Pro Local Server on port 8080...
cd /d "%~dp0"
echo Server starting, please wait...
start "" "http://localhost:8080/admin-login.html"
python -m http.server 8080
pause
