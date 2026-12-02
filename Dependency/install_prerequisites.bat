@echo off
:: Check for Administrator privileges
echo Checking administrative privileges...
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [WARNING] Please run this script as Administrator to install system-level software!
    echo Right-click this file and select "Run as administrator".
    pause
    exit /b
)

echo ===================================================
echo   System Prerequisites Installer (Using Winget)
echo ===================================================
echo.
echo This script will install Node.js, Java JDK 21, Python 3.10, and PostgreSQL.
echo Windows Package Manager (winget) will download and run the official installers.
echo.

:: 1. Install Node.js LTS
echo Installing Node.js LTS...
winget install --id OpenJS.NodeJS.LTS --exact --silent --accept-package-agreements --accept-source-agreements
if %errorlevel% neq 0 (
    echo [INFO] Node.js install finished or already present.
) else (
    echo [SUCCESS] Node.js installed.
)
echo.

:: 2. Install Java JDK 21
echo Installing Eclipse Temurin JDK 21...
winget install --id Eclipse.Temurin.21.JDK --exact --silent --accept-package-agreements --accept-source-agreements
if %errorlevel% neq 0 (
    echo [INFO] JDK 21 install finished or already present.
) else (
    echo [SUCCESS] Java JDK 21 installed.
)
echo.

:: 3. Install Python 3.10
echo Installing Python 3.10...
winget install --id Python.Python.3.10 --exact --silent --accept-package-agreements --accept-source-agreements
if %errorlevel% neq 0 (
    echo [INFO] Python install finished or already present.
) else (
    echo [SUCCESS] Python installed.
)
echo.

:: 4. Install PostgreSQL Server
echo Installing PostgreSQL Server...
echo Note: PostgreSQL installer may open a setup wizard window. Please complete it and set a password.
winget install --id PostgreSQL.PostgreSQL --exact --accept-package-agreements --accept-source-agreements
if %errorlevel% neq 0 (
    echo [INFO] PostgreSQL install finished or already present.
) else (
    echo [SUCCESS] PostgreSQL Server installed.
)

echo.
echo ===================================================
echo   Prerequisite Installations Completed!
echo   *IMPORTANT: Please restart your computer* to apply the environment path variables.
echo   After restart, you can run setup_environment.bat.
echo ===================================================
pause
