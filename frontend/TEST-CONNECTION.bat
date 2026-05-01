@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\frontend"

echo 🔧 Campus Nexus - Connection Test
echo ================================
echo.
echo 📋 This will test your backend connection and APIs
echo 🔗 Backend: http://localhost:5000
echo.

echo 🔍 Opening connection test page...
echo.

start test-connection.html

echo ✅ Connection test opened!
echo.
echo 💡 Follow the steps on the page:
echo    1. Test Backend Connection
echo    2. Test Students API
echo    3. Test Buildings API
echo    4. Test Activities API
echo    5. Test Assignment Analytics
echo.
echo 💡 If tests fail, make sure backend is running:
echo    cd ..\backend
echo    node server-sqlite.js
echo.

pause
