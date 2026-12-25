@echo off
title Cloudflare Tunnel - SolarnodeBD
echo ========================================================
echo Starting Cloudflare Tunnel for solarnodebd.com...
echo ========================================================
cd /d "%~dp0"
if not defined CLOUDFLARED_TUNNEL_TOKEN (
  echo Set CLOUDFLARED_TUNNEL_TOKEN before running this script.
  exit /b 1
)
cloudflared.exe tunnel run --token "%CLOUDFLARED_TUNNEL_TOKEN%"
pause
