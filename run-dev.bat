@echo off
echo ========================================
echo Starting Attendance System (Dev Profile)
echo ========================================
echo.
echo Using H2 in-memory database (no MySQL required)
echo.
set SPRING_PROFILES_ACTIVE=dev
mvn spring-boot:run
pause

