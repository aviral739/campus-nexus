@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Start Everything
echo ================================
echo.
echo 📋 Starting your complete system...
echo.

echo 🗄️ Step 1: Starting Backend Server...
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server started!
echo ⏳ Waiting 5 seconds...
timeout /t 5 /nobreak >nul

echo.
echo 🖥️ Step 2: Starting Desktop Database Manager...
cd ..\database-desktop
start "Desktop Database" cmd /k "npm start"

echo ✅ Desktop database manager started!
echo ⏳ Waiting 5 seconds...
timeout /t 5 /nobreak >nul

echo.
echo 🌐 Step 3: Opening Frontend Dashboard...
cd ..\frontend
start index-fixed.html

echo ✅ Frontend dashboard opened!
echo.
echo 🎉 Everything is now running!
echo.
echo 📊 Your system components:
echo    🗄️ Backend: Running in separate window
echo    🖥️ Desktop DB: Running in separate window  
echo    🌐 Frontend: Opened in browser
echo.
echo 💡 Frontend will show real SQLite data!
echo.

pause
