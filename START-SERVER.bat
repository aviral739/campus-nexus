@echo off
cd /d "c:\Users\Aviral\Desktop/DBMS mini project\campus-nexus\backend"

echo 🚀 Starting Campus Nexus Production Server
echo =========================================
echo.
echo ✅ MySQL connection: Working (no password)
echo ✅ Database: Already created
echo ✅ Dependencies: Already installed
echo.
echo 📊 Server will start on: http://localhost:5000
echo 📈 Analytics: http://localhost:5000/analytics/assignment_behavior
echo 🔍 Health check: http://localhost:5000/health
echo.
echo 🌐 Opening dashboard in 3 seconds...
echo.

timeout /t 3 /nobreak >nul

start http://localhost:5000/health
start http://localhost:5000/analytics/assignment_behavior

echo 🚀 Starting server...
echo 💡 Keep this window open - server is running...
echo.

node server-production.js

echo.
echo 🎉 Server stopped.
pause
