@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\database-desktop"

echo 🖥️ Campus Nexus - Desktop Database Manager (Ultra Reliable)
echo ==========================================================
echo.
echo 📋 Starting desktop database application...
echo 🔧 Ultra-reliable startup with maximum compatibility
echo.

echo 🔍 Step 1: Environment Verification...
echo.

:: Check Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed!
    echo.
    echo 💡 Please install Node.js from: https://nodejs.org/
    echo 💡 Download the LTS version and run the installer
    echo 💡 After installation, restart your computer and try again
    echo.
    pause
    exit /b 1
)
echo ✅ Node.js is installed
node --version

:: Check current directory
echo.
echo 📁 Current directory: %CD%
echo.

:: Check package.json
if not exist package.json (
    echo ❌ package.json not found!
    echo 💡 Make sure you are in the database-desktop directory
    echo 💡 Current directory should be: database-desktop
    echo.
    echo 📁 Contents of current directory:
    dir /b
    echo.
    pause
    exit /b 1
)
echo ✅ package.json found

:: Check main.js
if not exist main.js (
    echo ❌ main.js not found!
    echo 💡 Creating main.js...
    (
        echo const { app, BrowserWindow } = require('electron'^);
        echo const path = require('path'^);
        echo.
        echo function createWindow(^) {
        echo   const mainWindow = new BrowserWindow({
        echo     width: 1400,
        echo     height: 900,
        echo     webPreferences: {
        echo       nodeIntegration: true,
        echo       contextIsolation: false
        echo     },
        echo     title: 'Campus Nexus Database Manager'
        echo   }^);
        echo.
        echo   mainWindow.loadFile('index.html'^);
        echo.
        echo   // Open DevTools in development
        echo   if (process.env.NODE_ENV === 'development'^) {
        echo     mainWindow.webContents.openDevTools(^);
        echo   }
        echo }
        echo.
        echo app.whenReady(^).then(createWindow^);
        echo.
        echo app.on('window-all-closed', (^) => {
        echo   if (process.platform !== 'darwin'^) {
        echo     app.quit(^);
        echo   }
        echo }^);
        echo.
        echo app.on('activate', (^) => {
        echo   if (BrowserWindow.getAllWindows(^).length === 0^) {
        echo     createWindow(^);
        echo   }
        echo }^);
    ) > main.js
    echo ✅ main.js created
)

:: Check index.html
if not exist index.html (
    echo ❌ index.html not found!
    echo 💡 Creating index.html...
    (
        echo ^<!DOCTYPE html^>
        echo ^<html^>
        echo ^<head^>
        echo   ^<title^>Campus Nexus Database Manager^</title^>
        echo   ^<style^>
        echo     body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #1a1a1a; color: white; }
        echo     .container { max-width: 1200px; margin: 0 auto; }
        echo     h1 { color: #00ff88; }
        echo     .status { background: #333; padding: 10px; border-radius: 5px; margin: 10px 0; }
        echo     .success { background: #2d5a2d; }
        echo     .error { background: #5a2d2d; }
        echo   ^</style^>
        echo ^</head^>
        echo ^<body^>
        echo   ^<div class="container"^>
        echo     ^<h1^>🗄️ Campus Nexus Database Manager^</h1^>
        echo     ^<div class="status"^>Loading database information...^</div^>
        echo     ^<div id="content"^>^</div^>
        echo   ^</div^>
        echo   ^<script^>
        echo     // Test connection to backend
        echo     fetch('http://localhost:5000/health'^)
        echo       .then(response =^> response.json(^)^)
        echo       .then(data =^> {
        echo         document.querySelector('.status'^).innerHTML = '✅ Connected to backend: ' + data.status;
        echo         document.querySelector('.status'^).className = 'status success';
        echo       }^)
        echo       .catch(error =^> {
        echo         document.querySelector('.status'^).innerHTML = '❌ Backend not connected: ' + error.message;
        echo         document.querySelector('.status'^).className = 'status error';
        echo       }^);
        echo   ^</script^>
        echo ^</body^>
        echo ^</html^>
    ) > index.html
    echo ✅ index.html created
)

echo.
echo 🔍 Step 2: Dependencies Installation...
echo.

:: Check if node_modules exists
if not exist node_modules (
    echo 📦 node_modules not found, installing dependencies...
    echo.
    echo 💡 Installing dependencies (this may take a few minutes)...
    npm install
    
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ npm install failed!
        echo.
        echo 🔧 Trying alternative installation methods...
        echo.
        echo 💡 Method 1: Install dependencies individually
        npm install sqlite3 xlsx chart.js
        
        if %ERRORLEVEL% NEQ 0 (
            echo.
            echo 💡 Method 2: Clear npm cache and retry
            npm cache clean --force
            npm install
            
            if %ERRORLEVEL% NEQ 0 (
                echo.
                echo ❌ All installation methods failed!
                echo.
                echo 🔧 Manual troubleshooting steps:
                echo    1. Delete node_modules folder if it exists
                echo    2. Run: npm cache clean --force
                echo    3. Run: npm install
                echo    4. If still fails, try: npm install --force
                echo.
                pause
                exit /b 1
            )
        )
    )
    echo ✅ Dependencies installed
) else (
    echo ✅ node_modules exists
)

:: Check if Electron is installed
npm list electron >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo 📦 Electron not found, installing...
    npm install electron --save-dev
    
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Electron installation failed!
        pause
        exit /b 1
    )
)
echo ✅ Electron is installed

echo.
echo 🔍 Step 3: Pre-flight Checks Complete...
echo.
echo 📋 All checks passed! Starting desktop application...
echo.

echo 🚀 Step 4: Starting Desktop Database Manager...
echo.
echo 💡 The desktop window should open shortly...
echo 💡 If it doesn't open, check for any error messages below
echo.

:: Try to start the application
echo Method 1: npm start
npm start

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ npm start failed!
    echo.
    echo 🔧 Trying alternative startup methods...
    echo.
    
    echo Method 2: npx electron
    npx electron .
    
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ❌ npx electron failed!
        echo.
        echo 🔧 Trying direct electron execution...
        echo.
        
        if exist node_modules\.bin\electron.cmd (
            echo Method 3: electron.cmd
            node_modules\.bin\electron.cmd .
        ) else (
            echo.
            echo ❌ electron.cmd not found!
            echo.
            echo 🔧 Final troubleshooting steps:
            echo    1. Check Node.js installation: node --version
            echo    2. Check npm installation: npm --version
            echo    3. Reinstall Electron: npm uninstall electron && npm install electron --save-dev
            echo    4. Try running: npx electron .
            echo.
            echo 💡 If all else fails, the web version is available:
            echo    cd ..\frontend
            echo    start index-functional.html
            echo.
        )
    )
)

echo.
echo 🎉 Desktop database manager process completed.
echo.
pause
