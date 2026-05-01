@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🗄️ Setting up Production Database for Campus Nexus
echo ==================================================
echo.

echo 📋 Step 1: Creating production database schema...
echo.

mysql -u root -p < database/production-schema.sql

if %ERRORLEVEL% EQU 0 (
    echo ✅ Database schema created successfully!
) else (
    echo ❌ Database schema creation failed!
    echo 💡 Please check MySQL connection and try again
    pause
    exit /b 1
)

echo.
echo 📋 Step 2: Installing required dependencies...
echo.

cd backend
npm install xlsx --save

if %ERRORLEVEL% EQU 0 (
    echo ✅ Dependencies installed successfully!
) else (
    echo ❌ Dependencies installation failed!
    pause
    exit /b 1
)

echo.
echo 📋 Step 3: Starting production server...
echo.

node server-production.js

pause
