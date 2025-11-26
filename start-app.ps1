# Employee Attendance Management System Launcher
Write-Host "Starting Employee Attendance Management System..." -ForegroundColor Green
Write-Host ""

# Check if JAR file exists
if (-not (Test-Path "target/attendance-1.0.0.jar")) {
    Write-Host "JAR file not found. Building application..." -ForegroundColor Yellow
    mvn clean package -DskipTests
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Build failed!" -ForegroundColor Red
        exit 1
    }
}

# Start the Spring Boot application in background
Write-Host "Starting Spring Boot application..." -ForegroundColor Cyan
$process = Start-Process -FilePath "java" -ArgumentList "-jar", "target/attendance-1.0.0.jar" -PassThru -WindowStyle Hidden

# Wait for application to start
Write-Host "Waiting for application to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Check if application is running
$portCheck = Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue
if ($portCheck) {
    Write-Host "Application started successfully!" -ForegroundColor Green
    Write-Host "Opening web application..." -ForegroundColor Cyan
    
    # Open the web application in default browser
    Start-Process "http://localhost:8081"
    
    Write-Host ""
    Write-Host "Web Application URLs:" -ForegroundColor Magenta
    Write-Host "  Main Dashboard: http://localhost:8081/" -ForegroundColor White
    Write-Host "  Attendance:     http://localhost:8081/attendance.html" -ForegroundColor White
    Write-Host "  Employees:      http://localhost:8081/employees.html" -ForegroundColor White
    Write-Host "  Reports:        http://localhost:8081/reports.html" -ForegroundColor White
    Write-Host "  Settings:       http://localhost:8081/settings.html" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the application" -ForegroundColor Yellow
    
    # Keep the script running until user stops it
    try {
        while ($process -and !$process.HasExited) {
            Start-Sleep -Seconds 1
        }
    } catch {
        Write-Host "Stopping application..." -ForegroundColor Red
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    }
} else {
    Write-Host "Failed to start application!" -ForegroundColor Red
    Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    exit 1
}
