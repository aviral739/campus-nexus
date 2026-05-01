@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\backend"

echo 🗄️ Campus Nexus - SQLite Setup (No MySQL Required!)
echo ================================================
echo.
echo 📋 This will automatically:
echo   1. Install SQLite dependency
echo   2. Create SQLite database
echo   3. Insert sample data
echo   4. Install other dependencies
echo   5. Start SQLite server
echo   6. Open database manager
echo.

echo 📦 Step 1: Installing SQLite dependency...
npm install sqlite3

if %ERRORLEVEL% NEQ 0 (
    echo ❌ SQLite installation failed!
    pause
    exit /b 1
)

echo ✅ SQLite installed successfully!
echo.

echo 📦 Step 2: Installing other dependencies...
npm install xlsx --save

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Dependencies installation failed!
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully!
echo.

echo 🚀 Step 3: Starting SQLite server...
echo.
echo 📊 Server will start on: http://localhost:5000
echo 🗄️ Database Manager: http://localhost:5000/database-manager/
echo 📈 Assignment Analytics: http://localhost:5000/analytics/assignment_behavior
echo 🔍 Health Check: http://localhost:5000/health
echo.
echo 💡 SQLite database file: database/campus_nexus.db
echo 💡 Keep this terminal open - server is running...
echo 🌐 Opening database manager in 3 seconds...
echo.

timeout /t 3 /nobreak >nul

start http://localhost:5000/database-manager/
start http://localhost:5000/health

node server-sqlite.js

echo.
echo 🎉 Server stopped.
pause
