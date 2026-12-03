@echo off
rem Doppelklick startet das Review-Portal lokal unter http://localhost:8000
cd /d "%~dp0"
set PHP=php
set EXT=
if exist "C:\php\php.exe" (
  set PHP=C:\php\php.exe
  set EXT=-d extension_dir=C:\php\ext -d extension=pdo_sqlite -d extension=sqlite3 -d extension=mbstring -d extension=fileinfo
)
%PHP% -v >nul 2>&1
if errorlevel 1 (
  echo PHP wurde nicht gefunden. Bitte PHP nach C:\php entpacken, siehe README.
  pause
  exit /b 1
)
echo Review-Portal laeuft: http://localhost:8000   (Beenden: dieses Fenster schliessen)
start "" "http://localhost:8000/install.php"
%PHP% %EXT% -d upload_max_filesize=64M -d post_max_size=70M -S localhost:8000 dev-router.php
