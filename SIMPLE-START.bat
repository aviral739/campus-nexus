@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Simple Start
echo ============================
echo.
echo 📋 Let's start everything step by step...
echo.

echo 🔍 Step 1: Check if Node.js is installed...
node --version
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed!
    echo 💡 Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js is installed!
echo.

echo 🗄️ Step 2: Start Backend Server...
echo.
echo 💡 Opening backend in new window...
echo.

cd backend
start "Backend Server" cmd /k "echo Starting backend... && node server-sqlite.js && pause"

echo ⏳ Waiting 10 seconds for backend to start...
timeout /t 10 /nobreak >nul

echo.
echo 🌐 Step 3: Open Frontend...
echo.
cd ..\frontend
start index-complete.html

echo.
echo 🎉 Done! Check if:
echo    ✅ Backend window opened and shows server running
echo    ✅ Frontend opened in browser
echo.
echo 💡 If backend shows errors, check:
echo    - SQLite is installed (npm install sqlite3)
echo    - Database file exists (database/campus_nexus.db)
echo.

pause
