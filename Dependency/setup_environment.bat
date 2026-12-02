@echo off
echo ===================================================
echo     Integrated Radar EW Simulator Setup Script
echo ===================================================
echo.

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed! Please install Node.js (LTS version) before running this script.
    pause
    exit /b
)
echo [SUCCESS] Node.js is installed.

:: Check for Java
where java >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Java JDK is NOT installed! Please install JDK 21 before running this script.
    pause
    exit /b
)
echo [SUCCESS] Java JDK is installed.

:: Check for Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python is NOT installed! Please install Python 3.10+ before running this script.
    pause
    exit /b
)
echo [SUCCESS] Python is installed.

echo.
echo ---------------------------------------------------
echo 1. Installing Frontend React Dependencies...
echo ---------------------------------------------------
cd /d "%~dp0..\frontend"
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install React dependencies!
    pause
    exit /b
)
echo [SUCCESS] Frontend dependencies installed.

echo.
echo ---------------------------------------------------
echo 2. Installing Python AI Engine Dependencies...
echo ---------------------------------------------------
cd /d "%~dp0..\ai_model"
if not exist .venv (
    echo Creating Python Virtual Environment (.venv)...
    python -m venv .venv
)
call .venv\Scripts\activate
echo Installing pip packages...
python -m pip install --upgrade pip
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install python dependencies!
    pause
    exit /b
)
echo [SUCCESS] Python dependencies installed.

echo.
echo ---------------------------------------------------
echo 3. Setting up Environment Config Files...
echo ---------------------------------------------------
if not exist .env (
    if exist "%~dp0.env" (
        echo Copying API Key configuration file...
        copy "%~dp0.env" .env
    ) else (
        echo Copying example environment configuration file...
        copy "%~dp0.env.example" .env
    )
)
echo.
echo ===================================================
echo   SETUP COMPLETED SUCCESSFULLY!
echo   You can now launch the project using launch_all.bat
echo ===================================================
pause
