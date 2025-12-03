@echo off
echo ========================================
echo Restarting SkyDesk Backend Server
echo ========================================
echo.

cd skydesk-backend

echo [1/3] Cleaning previous build...
call mvn clean

echo.
echo [2/3] Compiling and packaging...
call mvn package -DskipTests

echo.
echo [3/3] Starting server...
echo Server will start on http://localhost:8080
echo Press Ctrl+C to stop the server
echo.

call mvn spring-boot:run
