@echo off
rem One-click start for the Quotes app.
rem Starts the dev server, opens the browser when it's ready.
rem If the app is already running, it just opens the browser.

if "%~1"==":open" goto open

title Quotes app
cd /d "%~dp0"

call :isup && (call :browse & exit /b 0)

rem A second copy of this script waits in the background, then opens the browser.
start "" /b cmd /c ""%~f0" :open"

echo Starting the Quotes app...
echo Your browser will open when it's ready.
echo Keep this window open while you use the app. Close it to stop the app.
echo.
call npm run dev
exit /b

:open
for /l %%i in (1,1,90) do (
  call :isup && (call :browse & exit /b 0)
  ping -n 2 127.0.0.1 >nul
)
echo The app did not start within 90 seconds. Check the messages above.
exit /b 1

:isup
curl.exe -s -o nul --max-time 3 http://localhost:3000/
exit /b %errorlevel%

:browse
if defined QUOTES_NO_BROWSER (echo [test] would open http://localhost:3000) else (start "" http://localhost:3000)
exit /b 0
