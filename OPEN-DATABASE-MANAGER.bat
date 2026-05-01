@echo off
echo 🗄️ Opening Campus Nexus Database Manager
echo =====================================
echo.
echo 📊 Beautiful database interface opening...
echo 🌐 Separate window from terminal
echo 📈 Real-time database management
echo.
echo 💡 Keep this terminal open for backend server
echo 💡 Database manager opens in new browser window
echo.

timeout /t 2 /nobreak >nul

start http://localhost:5000/database-manager/

echo ✅ Database Manager opened in new window!
echo 📊 You can now manage your database beautifully
echo.
echo 🌐 Available at: http://localhost:5000/database-manager/
echo 📈 Features:
echo    - Student management
echo    - Building monitoring  
echo    - Activity tracking
echo    - Analytics dashboard
echo    - Real-time updates
echo.

pause
