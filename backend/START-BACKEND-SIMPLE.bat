@echo off
cd /d "c:\Users\Aviral\Desktop/DBMS mini project\campus-nexus\backend"

echo 🗄️ Campus Nexus - Start Backend Server
echo ====================================
echo.
echo 📋 Starting SQLite backend server...
echo 🚀 Server will run on: http://localhost:5000
echo 📊 Database: SQLite (campus_nexus.db)
echo.
echo 💡 Keep this window open while using the frontend
echo 💡 Frontend will connect to this server
echo.

node server-sqlite.js

echo.
echo 🎉 Backend server stopped.
pause
