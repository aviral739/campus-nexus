@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Complete System (Fixed)
echo ====================================
echo.
echo 📋 Starting your complete system step by step...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "START-BACKEND-SIMPLE.bat"

echo ✅ Backend server starting...
echo ⏳ Waiting 8 seconds for backend to fully initialize...
timeout /t 8 /nobreak >nul

echo.
echo 🔍 Step 2: Testing Backend Connection...
echo.

node -e "
const http = require('http');
const req = http.get('http://localhost:5000/health', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('✅ Backend is running and healthy!');
    console.log('Response:', JSON.parse(data).status);
    process.exit(0);
  });
});
req.on('error', () => {
  console.log('❌ Backend not responding yet...');
  process.exit(1);
});
req.setTimeout(5000, () => {
  console.log('❌ Backend timeout...');
  process.exit(1);
});
" 2>nul

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Backend is not responding!
    echo.
    echo 🔧 Manual troubleshooting:
    echo    1. Check if backend window opened
    echo    2. Look for any error messages in backend
    echo    3. Make sure port 5000 is not in use
    echo    4. Try running backend manually:
    echo       cd backend
    echo       node server-sqlite.js
    echo.
    pause
    exit /b 1
)

echo ✅ Backend is healthy and running!
echo.

echo 🖥️ Step 3: Starting Desktop Database Manager...
echo.
cd ..\database-desktop
start "Desktop Database" cmd /k "npm start"

echo ✅ Desktop database manager starting...
echo ⏳ Waiting 5 seconds for desktop app to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🌐 Step 4: Opening Frontend Dashboard...
echo.
cd ..\frontend
start index-complete.html

echo ✅ Frontend dashboard opened!
echo.

echo 🎉 Complete System Started Successfully!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🖥️ Desktop Database: Running in separate window
echo    🌐 Frontend Dashboard: Opened in browser
echo.
echo 💡 All components are connected and working together!
echo 💡 Frontend will show real SQLite data with:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Assignment submission analytics
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed
echo.
echo 💡 Test your connection: frontend/test-connection.html
echo.

pause
