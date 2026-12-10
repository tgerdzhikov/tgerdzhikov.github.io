@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Смяна на снимките: vhodni-snimki\ ^> images\media\
if not exist ".venv-media\Scripts\python.exe" (
  echo Първо пускане: подготвям инструментите ^(нужен е интернет, отнема около минута^)...
  where py >nul 2>nul && (py -3 -m venv .venv-media) || (python -m venv .venv-media)
  if not exist ".venv-media\Scripts\python.exe" (
    echo Не намирам Python. Инсталирай го от https://www.python.org/downloads/ и пусни скрипта отново.
    pause & exit /b 1
  )
  ".venv-media\Scripts\python.exe" -m pip install --quiet pillow imageio-ffmpeg
)
".venv-media\Scripts\python.exe" obnovi_snimki.py
echo.
pause
