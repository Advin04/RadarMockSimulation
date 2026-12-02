@echo off
echo ===================================================
echo    Integrated Radar EW Simulator Launcher
echo ===================================================
echo.

echo Starting Spring Boot Backend (Port 8081)...
start "Spring Boot Backend" cmd /k "cd /d "%~dp0..\demo" && mvn spring-boot:run"

echo Starting Python Flask AI Engine (Port 5000)...
start "Flask AI Engine" cmd /k "cd /d "%~dp0..\ai_model" && .venv\Scripts\activate && python app.py"

echo Starting React Frontend Client (Port 5173)...
start "React Frontend" cmd /k "cd /d "%~dp0..\frontend" && npm run dev"

echo.
echo ===================================================
echo    All services are launching in separate windows!
echo    Frontend will be available at http://localhost:5173
echo ===================================================
timeout /t 5
