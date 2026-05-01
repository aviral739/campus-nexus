@echo off
cd /d "c:\Users\Aviral\Desktop/DBMS mini project/campus-nexus\frontend"

echo 🌐 Campus Nexus - Frontend Dashboard
echo ===================================
echo.
echo 📋 This will open your frontend dashboard
echo 📊 Connected to SQLite database
echo 📈 Real-time analytics and monitoring
echo.
echo 🚀 Features:
echo    ✅ Beautiful frontend dashboard
echo    ✅ Real-time student analytics
echo    ✅ Interactive campus map
echo    ✅ Assignment behavior charts
echo    ✅ Building occupancy monitoring
echo    ✅ Live activity feed
echo.

echo 🌐 Step 1: Opening frontend dashboard...
echo.

echo 💡 Opening dashboard in your default browser...
echo 💡 Make sure your backend server is running on port 5000
echo.

timeout /t 2 /nobreak >nul

start index.html

echo ✅ Frontend dashboard opened!
echo.
echo 📊 Dashboard URL: file:///c:/Users/Aviral/Desktop/DBMS%20mini%20project/campus-nexus/frontend/index.html
echo 🔗 Backend API: http://localhost:5000
echo.
echo 💡 If data doesn't load, make sure backend server is running:
echo    cd backend && START-SQLITE.bat
echo.

pause
