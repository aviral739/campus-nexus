@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\database-desktop"

echo 🖥️ Campus Nexus - Desktop Database Manager (Fixed)
echo ================================================
echo.
echo 📋 Starting desktop database application...
echo.

echo 🔍 Step 1: Checking if Electron is installed...
npm list electron >nul 2>&1

if %ERRORLEVEL% NEQ 0 (
    echo 📦 Electron not found, installing...
    npm install electron
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Electron installation failed!
        echo 💡 Try running manually: npm install electron
        pause
        exit /b 1
    )
)

echo ✅ Electron is installed!
echo.

echo 🚀 Step 2: Starting desktop application...
echo.

echo 💡 Opening desktop database manager...
echo 💡 This will open in a separate window
echo.

npm start

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to start desktop app!
    echo 🔧 Trying alternative method...
    echo.
    echo 💡 Try running manually:
    echo    npm start
    echo.
    echo 💡 Or check if Node.js is installed:
    echo    node --version
    echo.
)

echo.
echo 🎉 Desktop database manager closed.
pause
