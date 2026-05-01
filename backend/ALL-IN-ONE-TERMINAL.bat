@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\backend"

echo 🗄️ Campus Nexus - All-in-One Terminal Setup
echo ========================================
echo.
echo 📋 This will automatically:
echo   1. Check MySQL installation
echo   2. Test MySQL connection
echo   3. Create production database
echo   4. Install dependencies
echo   5. Start terminal server
echo   6. Open database manager
echo.

echo 🔍 Step 1: Checking MySQL installation...
mysql --version 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL is not installed!
    echo.
    echo 🔧 Please install MySQL first:
    echo    1. Download from: https://dev.mysql.com/downloads/mysql/
    echo    2. Install MySQL Server
    echo    3. Remember your root password
    echo    4. Run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ MySQL is installed!
echo.

echo 🔍 Step 2: Testing MySQL connection...
echo 💡 Enter your MySQL root password when prompted
echo.

mysql -u root -p -e "SELECT 'MySQL connection successful!' as status;" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL connection failed!
    echo.
    echo 🔧 Troubleshooting:
    echo    1. Make sure MySQL service is running
    echo    2. Try: net start mysql
    echo    3. Check your root password
    echo    4. Try: mysql -u root -p
    echo.
    pause
    exit /b 1
)

echo ✅ MySQL connection successful!
echo.

echo 🔍 Step 3: Creating production database...
mysql -u root -p < ../database/production-schema.sql

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Database creation failed!
    pause
    exit /b 1
)

echo ✅ Database created successfully!
echo.

echo 📦 Step 4: Installing dependencies...
npm install xlsx --save

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Dependencies installation failed!
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully!
echo.

echo 🚀 Step 5: Starting terminal server...
echo.
echo 📊 Server will start on: http://localhost:5000
echo 🗄️ Database Manager: http://localhost:5000/database-manager/
echo 📈 Assignment Analytics: http://localhost:5000/analytics/assignment_behavior
echo 🔍 Health Check: http://localhost:5000/health
echo.
echo 💡 Keep this window open - server is running...
echo 🌐 Opening database manager in 3 seconds...
echo.

timeout /t 3 /nobreak >nul

start http://localhost:5000/database-manager/
start http://localhost:5000/health

node server-terminal.js

echo.
echo 🎉 Server stopped.
pause
