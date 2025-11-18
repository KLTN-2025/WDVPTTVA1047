@echo off
echo Building and running Cinema Application...

REM Build the application
echo Building application...
call mvnw clean compile

if %ERRORLEVEL% neq 0 (
    echo Build failed!
    pause
    exit /b 1
)

echo Build successful!

REM Run the application
echo Starting application...
call mvnw spring-boot:run

pause
