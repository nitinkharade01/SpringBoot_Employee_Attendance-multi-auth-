@echo off
echo ========================================
echo Starting Employee Attendance System
echo ========================================
echo.
echo Building and starting application...
echo.

REM Clean and build the project
call mvn clean install -DskipTests

if %ERRORLEVEL% NEQ 0 (
    echo Build failed! Please check the errors above.
    pause
    exit /b 1
)

REM Run the Spring Boot application
call mvn spring-boot:run

pause

