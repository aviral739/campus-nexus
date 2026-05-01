@echo off
echo 🗄️ Campus Nexus - Terminal Only MySQL Setup
echo ==========================================
echo.
echo 📋 This setup uses MySQL directly (no XAMPP)
echo.

echo 🔍 Step 1: Check if MySQL is installed...
mysql --version 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL is not installed!
    echo.
    echo 🔧 Please install MySQL first:
    echo    1. Download MySQL from: https://dev.mysql.com/downloads/mysql/
    echo    2. Install MySQL Server (not MySQL Workbench)
    echo    3. Remember your root password during installation
    echo    4. Run this script again after installation
    echo.
    pause
    exit /b 1
)

echo ✅ MySQL is installed!
echo.

echo 🔍 Step 2: Test MySQL connection...
echo 💡 Enter your MySQL root password when prompted
echo.

mysql -u root -p -e "SELECT 'MySQL connection successful!' as status;" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL connection failed!
    echo.
    echo 🔧 Troubleshooting:
    echo    1. Make sure MySQL service is running
    echo    2. Check your root password
    echo    3. Try: mysql -u root -p (without -e option)
    echo.
    pause
    exit /b 1
)

echo ✅ MySQL connection successful!
echo.

echo 🔍 Step 3: Create database...
mysql -u root -p < database/production-schema.sql

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Database creation failed!
    pause
    exit /b 1
)

echo ✅ Database created successfully!
echo.

echo 📦 Step 4: Install dependencies...
cd backend
npm install xlsx --save

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Dependencies installation failed!
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully!
echo.

echo 🚀 Step 5: Start production server...
echo.
echo 📊 Server will start on: http://localhost:5000
echo 🗄️ Database Manager: http://localhost:5000/database-manager/
echo 📈 Assignment Analytics: http://localhost:5000/analytics/assignment_behavior
echo.
echo 💡 Keep this terminal open - server is running...
echo 🌐 Opening database manager in 3 seconds...
echo.

timeout /t 3 /nobreak >nul

start http://localhost:5000/database-manager/

node server-production-enhanced.js

echo.
echo 🎉 Server stopped.
pause
