@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\frontend"

echo 🌐 Campus Nexus - Frontend Dashboard (SQLite Backend)
echo ====================================================
echo.
echo 📋 This will open your frontend dashboard connected to SQLite
echo 🗄️ Backend: SQLite database on port 5000
echo 📊 Real-time analytics and monitoring
echo.
echo 🚀 Features:
echo    ✅ Connected to SQLite backend
echo    ✅ Real-time student data
echo    ✅ Live activity monitoring
echo    ✅ Interactive charts
echo    ✅ Auto-refresh every 15 seconds
echo.

echo 🔍 Step 1: Checking backend connection...
echo.

cd ..\backend
node -e "const http = require('http'); http.get('http://localhost:5000/health', (res) => { console.log('✅ Backend is running!'); process.exit(0); }).on('error', () => { console.log('❌ Backend not running!'); process.exit(1); });"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Backend server is not running!
    echo.
    echo 🔧 Please start the backend first:
    echo    cd backend
    echo    START-SQLITE.bat
    echo.
    echo 💡 Then run this frontend again
    pause
    exit /b 1
)

echo ✅ Backend server is running!
echo.

echo 🌐 Step 2: Opening frontend dashboard...
echo.

cd ..\frontend
start index-fixed.html

echo ✅ Frontend dashboard opened!
echo.
echo 📊 Dashboard URL: file:///c:/Users/Aviral/Desktop/DBMS%20mini%20project/campus-nexus/frontend/index-fixed.html
echo 🔗 Backend API: http://localhost:5000
echo 🔄 Auto-refresh: Every 15 seconds
echo.
echo 💡 The frontend will now show live data from your SQLite database!
echo.

pause
