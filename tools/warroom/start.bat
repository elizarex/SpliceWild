@echo off
title Slopcom war room
cd /d "%~dp0"
node verify.cjs && node server.js
pause
