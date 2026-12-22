@echo off
title Siva Aarogya Mantra - Independent Server
cd /d "%~dp0"
echo Starting Siva Aarogya Mantra server on port 5000 (independent of IDE/Antigravity)...
node server/index.js
pause
