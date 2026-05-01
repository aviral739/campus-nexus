@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\backend"

echo 🔧 Setting up Excel Integration for Campus Nexus...
echo.

echo 📦 Installing xlsx library...
npm install xlsx

echo.
echo 📁 Creating data directory...
if not exist "data" mkdir data

echo.
echo 📋 Please copy your Excel file to:
echo %cd%\data\students_data_clean.xlsx
echo.

echo 📊 Expected Excel columns:
echo - student_id (Student ID)
echo - name (Student Name)  
echo - activity_type (Activity Type)
echo - description (Description)
echo - timestamp (Submission Time)
echo - due_date (Due Date)
echo.

echo 🚀 Starting Excel-powered server...
node server-excel.js

pause
