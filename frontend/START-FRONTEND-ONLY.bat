@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\frontend"

echo 🌐 Campus Nexus - Frontend Dashboard
echo ==================================
echo.
echo 📋 Opening frontend dashboard (SQLite Backend)
echo 🗄️ Make sure backend is running on port 5000
echo.

echo 🔍 Checking backend connection...
echo.

cd ..\backend
node -e "
const http = require('http');
const req = http.get('http://localhost:5000/health', (res) => {
  console.log('✅ Backend is running!');
  process.exit(0);
});
req.on('error', () => {
  console.log('❌ Backend not running!');
  console.log('💡 Please start backend first:');
  console.log('   cd backend');
  console.log('   node server-sqlite.js');
  process.exit(1);
});
" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Backend server is not running!
    echo.
    echo 🔧 Please start the backend first:
    echo    cd ..\backend
    echo    node server-sqlite.js
    echo.
    echo 💡 Or run the complete system:
    echo    START-COMPLETE-SYSTEM.bat
    echo.
    pause
    exit /b 1
)

echo ✅ Backend server is running!
echo.

echo 🌐 Opening frontend dashboard...
echo.

cd ..\frontend
start index-fixed.html

echo ✅ Frontend dashboard opened!
echo.
echo 📊 Dashboard: file:///c:/Users/Aviral/Desktop/DBMS%20mini%20project/campus-nexus/frontend/index-fixed.html
echo 🔗 Backend: http://localhost:5000
echo 🔄 Auto-refresh: Every 15 seconds
echo.

pause
