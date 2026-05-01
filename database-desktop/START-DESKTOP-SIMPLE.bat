@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\database-desktop"

echo 🖥️ Campus Nexus - Desktop Database Manager (Simple)
echo =================================================
echo.
echo 📋 Starting desktop database application...
echo.

echo 🔍 Step 1: Environment Verification...
echo.

:: Check Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed!
    echo 💡 Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js is installed
node --version

:: Check package.json
if not exist package.json (
    echo ❌ package.json not found!
    pause
    exit /b 1
)
echo ✅ package.json found

echo.
echo 🔍 Step 2: Dependencies Installation...
echo.

:: Check if node_modules exists
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ npm install failed!
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed
) else (
    echo ✅ node_modules exists
)

echo.
echo 🔍 Step 3: Starting Desktop Application...
echo.

:: Try to start the application
echo Method 1: npm start
npm start

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ npm start failed!
    echo Method 2: npx electron
    npx electron .
    
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ❌ npx electron failed!
        echo Method 3: Direct electron
        if exist node_modules\.bin\electron.cmd (
            node_modules\.bin\electron.cmd .
        ) else (
            echo ❌ electron not found!
            echo 💡 Try: npm install electron --save-dev
        )
    )
)

echo.
echo 🎉 Desktop database manager process completed.
pause
