# Employee Attendance System - Run Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Employee Attendance System" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Building and starting application..." -ForegroundColor Yellow
Write-Host ""

# Clean and build the project
mvn clean install -DskipTests

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed! Please check the errors above." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Run the Spring Boot application
mvn spring-boot:run

