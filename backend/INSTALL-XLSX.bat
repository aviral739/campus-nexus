@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\backend"

echo 🔧 Installing xlsx library...
echo.

npm install xlsx --save

echo.
if exist "node_modules\xlsx" (
    echo ✅ xlsx library installed successfully!
    echo 🚀 Starting Excel-powered server...
    echo.
    node server-excel.js
) else (
    echo ❌ xlsx installation failed
    echo 📁 Please check your internet connection and try again
    echo 💡 You can continue using the fallback server:
    echo    node server-excel-fallback.js
)

pause
