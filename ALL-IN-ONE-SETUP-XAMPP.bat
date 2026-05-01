@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - XAMPP Production Setup
echo ==========================================
echo.
echo 📋 This will automatically:
echo   1. Create production MySQL database (XAMPP)
echo   2. Install all dependencies
echo   3. Start production server
echo   4. Open your dashboard
echo.

echo 🗄️ Step 1: Creating Production Database (XAMPP)...
echo ------------------------------------------------
echo 💡 XAMPP MySQL usually has NO password - just press Enter
echo.

mysql -u root < database/production-schema.sql

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Database setup failed!
    echo 💡 Trying with password 'root'...
    echo.
    mysql -u root -proot < database/production-schema.sql
    
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Both password attempts failed!
        echo 🔧 Please check your XAMPP MySQL setup
        echo 💡 Open XAMPP Control Panel -> MySQL -> Admin
        echo 💡 Or go to: http://localhost/phpmyadmin
        pause
        exit /b 1
    )
)

echo ✅ Database created successfully!
echo.

echo 📦 Step 2: Installing Dependencies...
echo ------------------------------------------------
cd backend
npm install xlsx --save

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Dependencies installation failed!
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully!
echo.

echo 🚀 Step 3: Starting Production Server...
echo ------------------------------------------------
echo 📊 Server will start on http://localhost:5000
echo 📈 Analytics endpoint: http://localhost:5000/analytics/assignment_behavior
echo 🔍 Health check: http://localhost:5000/health
echo.
echo 💡 Keep this window open - server is running...
echo 🌐 Opening dashboard in 3 seconds...
echo.

timeout /t 3 /nobreak >nul

start http://localhost:5000/health
start http://localhost:5000/analytics/assignment_behavior

node server-production.js

echo.
echo 🎉 Setup Complete! Server stopped.
pause
