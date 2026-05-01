@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\database-desktop"

echo 🖥️ Campus Nexus - Desktop Database (Ultra Fixed)
echo ===============================================
echo.
echo 📋 Starting desktop database application...
echo 🔧 Ultra-fixed version with maximum compatibility
echo.

echo 🔍 Step 1: Check Node.js...
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found!
    echo 💡 Please install Node.js from: https://nodejs.org/
    echo 💡 Download the LTS version and install it
    pause
    exit /b 1
)
echo ✅ Node.js is installed!
echo.

echo 🔍 Step 2: Check package.json...
if not exist package.json (
    echo ❌ package.json not found!
    echo 💡 Make sure you are in the database-desktop directory
    dir
    pause
    exit /b 1
)
echo ✅ package.json found!
echo.

echo 🔍 Step 3: Check dependencies...
npm list electron >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo 📦 Installing Electron...
    npm install electron --save
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install Electron!
        echo 💡 Trying alternative method...
        npm install electron@latest --save
        if %ERRORLEVEL% NEQ 0 (
            echo ❌ Still failed! Manual installation required:
            echo    1. Delete node_modules folder
            echo    2. Run: npm cache clean --force
            echo    3. Run: npm install
            pause
            exit /b 1
        )
    )
)
echo ✅ Electron is installed!
echo.

echo 🔍 Step 4: Check main.js...
if not exist main.js (
    echo ❌ main.js not found!
    echo 💡 Creating basic main.js...
    echo const { app, BrowserWindow } = require('electron'); > main.js
    echo function createWindow() { >> main.js
    echo   let win = new BrowserWindow({width: 800, height: 600}); >> main.js
    echo   win.loadFile('index.html'); >> main.js
    echo } >> main.js
    echo app.on('ready', createWindow); >> main.js
    echo ✅ Basic main.js created!
)
echo ✅ main.js found!
echo.

echo 🔍 Step 5: Check index.html...
if not exist index.html (
    echo ❌ index.html not found!
    echo 💡 Creating basic index.html...
    echo ^<html^>^<head^>^<title^>Database Manager^</title^>^</head^> > index.html
    echo ^<body^>^<h1^>Database Manager^</h1^>^<p^>Loading...^</p^>^</body^>^</html^> > index.html
    echo ✅ Basic index.html created!
)
echo ✅ index.html found!
echo.

echo 🚀 Step 6: Starting desktop application...
echo.
echo 💡 Starting Electron app...
echo 💡 Desktop window should open shortly...
echo.

rem Try different methods to start
echo Method 1: npm start
npm start >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Started with npm start!
    goto :success
)

echo.
echo Method 2: npx electron
npx electron . >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Started with npx electron!
    goto :success
)

echo.
echo Method 3: node_modules\.bin\electron
if exist node_modules\.bin\electron.cmd (
    node_modules\.bin\electron.cmd . >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Started with electron.cmd!
        goto :success
    )
)

echo.
echo Method 4: node node_modules\electron\cli.js
if exist node_modules\electron\cli.js (
    node node_modules\electron\cli.js . >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Started with cli.js!
        goto :success
    )
)

echo.
echo ❌ All startup methods failed!
echo.
echo 🔧 Manual troubleshooting:
echo    1. Check if Electron is properly installed: npm list electron
echo    2. Try reinstalling: npm uninstall electron && npm install electron
echo    3. Check for errors in package.json
echo    4. Try running: npx electron .
echo.
echo 💡 Alternative: Use web version instead:
echo    cd ..\frontend
echo    start index-compact.html
echo.

goto :end

:success
echo ✅ Desktop application started successfully!
echo.

:end
echo 🎉 Desktop database manager process completed.
pause
