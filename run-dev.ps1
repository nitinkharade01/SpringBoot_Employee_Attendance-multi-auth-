Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Attendance System (Dev Profile)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Using H2 in-memory database (no MySQL required)" -ForegroundColor Green
Write-Host ""

$env:SPRING_PROFILES_ACTIVE = "dev"
mvn spring-boot:run

