@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 냥냥 빌리지 맵 편집기를 켭니다... (처음엔 20~30초 걸릴 수 있어요)
echo 이 창을 닫으면 편집기가 꺼집니다. 저장은 assets\map-layout.json 에 됩니다.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\server.ps1" 8765
pause
