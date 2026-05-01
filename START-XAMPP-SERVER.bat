@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - XAMPP Server Startup
echo =====================================
echo.
echo 📋 Checking XAMPP MySQL status...
echo.

echo 🔍 Step 1: Test MySQL connection...
mysql -u root -e "SELECT 'MySQL is running!' as status;" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL is not running!
    echo.
    echo 🔧 Please start MySQL in XAMPP:
    echo    1. Open XAMPP Control Panel
    echo    2. Click "Start" next to MySQL
    echo    3. Wait for MySQL to show "Running"
    echo    4. Run this script again
    echo.
    echo 💡 Or start MySQL manually:
    echo    "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini"
    echo.
    pause
    exit /b 1
)

echo ✅ MySQL is running!
echo.

echo 📋 Step 2: Checking database...
mysql -u root -e "USE campus_nexus; SELECT 'Database exists' as status;" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo ⚠️ Database 'campus_nexus' not found, creating...
    mysql -u root < database/production-schema.sql
    
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Database creation failed!
        pause
        exit /b 1
    )
    
    echo ✅ Database created successfully!
) else (
    echo ✅ Database 'campus_nexus' exists!
)

echo.
echo 📋 Step 3: Starting production server...
echo.
echo 🚀 Server will start on: http://localhost:5000
echo 🗄️ Database Manager: http://localhost:5000/database-manager/
echo 📊 Assignment Analytics: http://localhost:5000/analytics/assignment_behavior
echo.
echo 💡 Keep this window open - server is running...
echo 🌐 Opening database manager in 3 seconds...
echo.

timeout /t 3 /nobreak >nul

start http://localhost:5000/database-manager/

cd backend
node server-production-enhanced.js

echo.
echo 🎉 Server stopped.
pause
