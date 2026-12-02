@echo off
echo ===================================================
echo    Integrated Radar EW Simulator - Docker Launcher
echo ===================================================
echo.

:: Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is NOT running! 
    echo Please start Docker Desktop before running this script.
    pause
    exit /b
)

echo [SUCCESS] Docker is running.
echo.
echo Building and launching containers. This may take a few minutes on the first run...
echo.
cd /d "%~dp0.."
docker-compose up --build

pause
