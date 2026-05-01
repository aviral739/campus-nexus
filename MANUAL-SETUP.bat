@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🔧 Manual Setup for Campus Nexus
echo ==============================
echo.

echo 📋 Step 1: Test MySQL Connection
echo.
echo 💡 Try these commands one by one:
echo.
echo   mysql -u root -e "SELECT 'test';"
echo   mysql -u root -proot -e "SELECT 'test';"
echo   mysql -u root -p"" -e "SELECT 'test';"
echo.

echo 📋 Step 2: When you find the working command, use:
echo.
echo   mysql -u root [PASSWORD_PART] < database/production-schema.sql
echo.
echo 📋 Step 3: Install dependencies:
echo.
echo   cd backend
echo   npm install xlsx --save
echo.
echo 📋 Step 4: Start server:
echo.
echo   node server-production.js
echo.

echo 🎯 Once you find the right password, use FIX-MYSQL.bat
echo.

pause
