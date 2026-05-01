@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\frontend"

echo 🌐 Campus Nexus - Complete Frontend Dashboard
echo ===========================================
echo.
echo 📋 This will open your complete frontend dashboard with:
echo    ✅ Interactive campus map with live student locations
echo    ✅ Assignment submission analytics
echo    ✅ Real-time activity monitoring
echo    ✅ Interactive charts and statistics
echo    ✅ Connected to SQLite backend
echo.

echo 🌐 Opening complete frontend dashboard...
echo.

start index-complete.html

echo ✅ Complete frontend dashboard opened!
echo.
echo 📊 Dashboard: index-complete.html
echo 🔗 Backend: http://localhost:5000 (must be running)
echo 🔄 Auto-refresh: Every 15 seconds
echo.
echo 💡 Features included:
echo    🗺️ Interactive campus map with real-time student locations
echo    📊 Assignment submission analytics with performance metrics
echo    📈 Department and building statistics
echo    🔄 Live activity feed with real-time updates
echo.
echo 💡 If you see no data, start the backend first:
echo    cd ..\backend
echo    node server-sqlite.js
echo.

pause
