@echo off
echo ========================================
echo Starting SkyDesk Backend with ENV vars
echo ========================================
echo.

cd skydesk-backend

echo Please enter your database credentials:
echo.

set /p DB_URL="Database URL (e.g., jdbc:postgresql://...): "
set /p DB_USERNAME="Database Username: "
set /p DB_PASSWORD="Database Password: "

echo.
echo Starting server with provided credentials...
echo Server will start on http://localhost:8080
echo Press Ctrl+C to stop the server
echo.

mvn spring-boot:run
