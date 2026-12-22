@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Falta o Node.js. Instale a versao LTS em https://nodejs.org e abra este arquivo de novo. & pause & exit /b 1)
start "" http://localhost:5173
node servidor.mjs
pause
