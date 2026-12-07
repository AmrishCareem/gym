@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"
title IronLog - Laravel Gym Log

echo ==========================================
echo   IronLog - Starting Application Server
echo ==========================================
echo.

:: Locate PHP executable
set "PHP_BIN=php"
where php >nul 2>&1
if errorlevel 1 (
    for /d %%D in ("C:\wamp64\bin\php\php*") do (
        if exist "%%~fD\php.exe" set "PHP_BIN=%%~fD\php.exe"
    )
)

"%PHP_BIN%" -v >nul 2>&1
if errorlevel 1 (
    echo [ERROR] PHP could not be found in PATH or C:\wamp64\bin\php\
    echo Please install PHP or start WAMP64 and try again.
    pause
    exit /b 1
)

:: Ensure .env exists
if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Creating .env from .env.example...
        copy ".env.example" ".env" >nul
        "%PHP_BIN%" artisan key:generate --no-interaction
    ) else (
        echo [ERROR] .env and .env.example were not found.
        pause
        exit /b 1
    )
)

:: Ensure Composer dependencies exist
if not exist "vendor\autoload.php" (
    echo [INFO] Installing Composer dependencies...
    call composer install --no-interaction
    if errorlevel 1 (
        echo [ERROR] Failed to install Composer dependencies.
        pause
        exit /b 1
    )
)

:: Ensure frontend build exists (or rebuild when --build is passed)
set "FORCE_BUILD=0"
if /i "%~1"=="--build" set "FORCE_BUILD=1"

if "%FORCE_BUILD%"=="1" goto :build_assets
if not exist "public\build\manifest.json" goto :build_assets
goto :after_build

:build_assets
if not exist "node_modules" (
    echo [INFO] Installing Node dependencies...
    call npm.cmd install
    if errorlevel 1 (
        echo [ERROR] Failed to run npm install.
        pause
        exit /b 1
    )
)
echo [INFO] Building frontend assets...
call npm.cmd run build
if errorlevel 1 (
    echo [ERROR] Frontend build failed.
    pause
    exit /b 1
)

:after_build

:: Run database migrations (verifies MySQL connection)
echo [INFO] Checking MySQL database and migrations...
"%PHP_BIN%" artisan migrate --force --no-interaction
if errorlevel 1 (
    echo.
    echo [ERROR] Database connection or migration failed.
    echo Please make sure your WAMP64 MySQL service is running ^(green WAMP icon^)
    echo and the "gym_log" database exists in MySQL.
    pause
    exit /b 1
)

:: Select first available local port starting at 8001
set "APP_PORT="
for %%P in (8001 8002 8003 8004 8005 8080) do (
    if not defined APP_PORT (
        netstat -ano | findstr ":%%P " | findstr "LISTENING" >nul 2>&1
        if errorlevel 1 set "APP_PORT=%%P"
    )
)

if not defined APP_PORT set "APP_PORT=8001"

echo.
echo [READY] Launching IronLog at http://127.0.0.1:%APP_PORT%
echo [INFO]  Keep this window open while using IronLog. Press Ctrl+C to stop.
echo.

:: Open browser once server begins listening
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" "http://127.0.0.1:%APP_PORT%""

"%PHP_BIN%" artisan serve --host=127.0.0.1 --port=%APP_PORT%
if errorlevel 1 (
    echo.
    echo [ERROR] Server stopped unexpectedly.
    pause
    exit /b 1
)

endlocal
