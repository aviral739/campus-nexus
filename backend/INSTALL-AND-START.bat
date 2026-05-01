@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\backend"

echo 🔧 Installing xlsx library...
echo.

npm install xlsx --save

echo.
echo ✅ Installation complete!
echo 🚀 Starting Excel-powered server...
echo.

node server-excel.js

pause
