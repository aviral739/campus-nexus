@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🔧 Fixing MySQL Connection for Campus Nexus
echo ==========================================
echo.

echo 📋 Testing different MySQL passwords...
echo.

echo 1. Trying NO password (XAMPP default)...
mysql -u root -e "SELECT 'Connection successful' as test;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ SUCCESS: No password works!
    echo 🗄️ Creating database with no password...
    mysql -u root < database/production-schema.sql
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Database created successfully!
        goto :SUCCESS
    )
)

echo.
echo 2. Trying password 'root'...
mysql -u root -proot -e "SELECT 'Connection successful' as test;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ SUCCESS: Password 'root' works!
    echo 🗄️ Creating database with password 'root'...
    mysql -u root -proot < database/production-schema.sql
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Database created successfully!
        goto :SUCCESS
    )
)

echo.
echo 3. Trying password '' (empty)...
mysql -u root -p"" -e "SELECT 'Connection successful' as test;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ SUCCESS: Empty password works!
    echo 🗄️ Creating database with empty password...
    mysql -u root -p"" < database/production-schema.sql
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Database created successfully!
        goto :SUCCESS
    )
)

echo.
echo ❌ All password attempts failed!
echo 🔧 Manual setup required:
echo.
echo 💡 Open XAMPP Control Panel:
echo    1. Start Apache and MySQL services
echo    2. Click "Admin" next to MySQL
echo    3. Check the MySQL user settings
echo.
echo 💡 Or try manually:
echo    mysql -u root -pYOUR_PASSWORD < database/production-schema.sql
echo.
goto :END

:SUCCESS
echo.
echo 🎉 Database setup complete!
echo 📦 Now installing dependencies...
echo.
cd backend
npm install xlsx --save

echo.
echo 🚀 Starting production server...
echo.
echo 📊 Server: http://localhost:5000
echo 📈 Analytics: http://localhost:5000/analytics/assignment_behavior
echo.
echo 💡 Opening dashboard in 3 seconds...
timeout /t 3 /nobreak >nul
start http://localhost:5000/health
start http://localhost:5000/analytics/assignment_behavior

node server-production.js

:END
pause
