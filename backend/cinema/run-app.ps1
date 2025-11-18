# PowerShell script to build and run Cinema Application

Write-Host "Building and running Cinema Application..." -ForegroundColor Green

# Build the application
Write-Host "Building application..." -ForegroundColor Yellow
& .\mvnw.cmd clean compile

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Build successful!" -ForegroundColor Green

# Run the application
Write-Host "Starting application..." -ForegroundColor Yellow
& .\mvnw.cmd spring-boot:run

Read-Host "Press Enter to exit"
