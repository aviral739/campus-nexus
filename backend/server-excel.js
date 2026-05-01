const express = require('express');
const cors = require('cors');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Global variables to cache Excel data
let excelData = [];
let lastFileRead = null;

/* ── Load Excel Data ────────────────────────────────────────────────── */
function loadExcelData() {
    try {
        const filePath = "./data/students_data_clean.xlsx";
        
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            console.error('❌ Excel file not found:', filePath);
            console.log('📁 Please copy your Excel file to:', path.resolve(filePath));
            excelData = [];
            return;
        }

        console.log('📊 Loading Excel data from:', filePath);
        
        // Read Excel file
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0]; // First sheet
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        console.log(`✅ Loaded ${jsonData.length} records from Excel`);
        
        // Process and cache the data
        excelData = jsonData.map(row => ({
            student_id: row.student_id || row.Student_ID || row['Student ID'] || '',
            name: row.name || row.Name || row.Student_Name || row['Student Name'] || '',
            activity_type: row.activity_type || row.Activity_Type || row['Activity Type'] || '',
            description: row.description || row.Description || '',
            timestamp: row.timestamp || row.Timestamp || new Date().toISOString(),
            due_date: row.due_date || row.Due_Date || row['Due Date'] || new Date().toISOString()
        }));
        
        lastFileRead = new Date();
        
        // Log sample data
        if (excelData.length > 0) {
            console.log('📋 Sample data:', excelData[0]);
            console.log('📊 Assignment submissions found:', excelData.filter(d => d.activity_type === 'assignment_submit').length);
        }
        
    } catch (error) {
        console.error('❌ Error loading Excel data:', error.message);
        excelData = [];
    }
}

/* ── Load Excel data at startup ─────────────────────────────────────── */
loadExcelData();

/* ── Routes ─────────────────────────────────────────────────────── */

// Get all students from Excel
app.get('/students', (req, res) => {
    try {
        // Extract unique students from Excel data
        const uniqueStudents = [...new Map(excelData.map(item => [item.student_id, item])).values()];
        
        res.json(uniqueStudents.map(student => ({
            student_id: student.student_id,
            name: student.name,
            email: `${student.name.toLowerCase().replace(/\s+/g, '.')}@campus.edu`,
            department: 'Computer Science',
            building_id: 1,
            cgpa: (Math.random() * 2 + 7).toFixed(2) // Mock CGPA for demo
        })));
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get buildings (mock data)
app.get('/buildings', (req, res) => {
    try {
        const buildings = [
            { building_id: 1, building_name: 'Engineering Block', x: 420, y: 80 },
            { building_id: 2, building_name: 'Library', x: 140, y: 80 },
            { building_id: 3, building_name: 'Lab Complex', x: 480, y: 220 },
            { building_id: 4, building_name: 'Cafeteria', x: 300, y: 200 },
            { building_id: 5, building_name: 'Admin Block', x: 110, y: 220 }
        ];
        res.json(buildings);
    } catch (error) {
        console.error('Error fetching buildings:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all activities from Excel
app.get('/activities', (req, res) => {
    try {
        const activities = excelData.map((item, index) => ({
            activity_id: index + 1,
            student_id: item.student_id,
            building_id: Math.floor(Math.random() * 5) + 1, // Random building for demo
            activity_type: item.activity_type,
            description: item.description,
            timestamp: item.timestamp,
            due_date: item.due_date
        }));
        
        res.json(activities);
    } catch (error) {
        console.error('Error fetching activities:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/* ── Assignment Submission Behavior Analytics ───────────────────── */
app.get('/analytics/assignment_behavior', (req, res) => {
    try {
        console.log('📊 Processing assignment analytics from Excel data...');
        
        // Filter assignment submissions
        const assignmentSubmissions = excelData.filter(item => 
            item.activity_type === 'assignment_submit'
        );
        
        console.log(`📋 Found ${assignmentSubmissions.length} assignment submissions`);
        
        if (assignmentSubmissions.length === 0) {
            console.log('⚠️ No assignment submissions found in Excel data');
            return res.json([]);
        }
        
        // Group by student_id and compute analytics
        const groupedData = assignmentSubmissions.reduce((acc, submission) => {
            const studentId = submission.student_id;
            const studentName = submission.name;
            
            if (!acc[studentId]) {
                acc[studentId] = {
                    student_id: studentId,
                    name: studentName,
                    total_submissions: 0,
                    early_submissions: 0,
                    submissions: []
                };
            }
            
            acc[studentId].total_submissions++;
            acc[studentId].submissions.push(submission);
            
            // Check if early submission
            if (submission.timestamp && submission.due_date) {
                const submissionTime = new Date(submission.timestamp);
                const dueTime = new Date(submission.due_date);
                
                if (submissionTime < dueTime) {
                    acc[studentId].early_submissions++;
                }
            }
            
            return acc;
        }, {});
        
        // Convert to array and sort by name
        const analyticsData = Object.values(groupedData)
            .map(student => ({
                student_id: student.student_id,
                name: student.name,
                total_submissions: student.total_submissions,
                early_submissions: student.early_submissions
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
        
        console.log(`📈 Analytics computed for ${analyticsData.length} students`);
        
        // Log results for debugging
        analyticsData.forEach((student, index) => {
            const earlyRate = student.total_submissions > 0 
                ? Math.round((student.early_submissions / student.total_submissions) * 100)
                : 0;
            const status = earlyRate >= 70 ? '🟢 Excellent' : 
                          earlyRate >= 50 ? '🟡 Good' : '🔴 Needs Help';
            console.log(`  ${index + 1}. ${student.name}: Total=${student.total_submissions}, Early=${student.early_submissions}, Rate=${earlyRate}% ${status}`);
        });
        
        res.json(analyticsData);
        
    } catch (error) {
        console.error('❌ Error processing assignment analytics:', error.message);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/* ── Health Check Endpoint ─────────────────────────────────────── */
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        dataLoaded: excelData.length > 0,
        lastFileRead: lastFileRead,
        totalRecords: excelData.length,
        assignmentSubmissions: excelData.filter(d => d.activity_type === 'assignment_submit').length
    });
});

/* ── Start Server ─────────────────────────────────────────────────── */
app.listen(PORT, () => {
    console.log('🚀 Campus Nexus Server (Excel Integration) running on port 5000');
    console.log('📊 Excel data source: ./data/students_data_clean.xlsx');
    console.log('🔍 Health check: http://localhost:5000/health');
    console.log('📈 Analytics endpoint: http://localhost:5000/analytics/assignment_behavior');
    
    // Log data status
    if (excelData.length === 0) {
        console.log('⚠️ No Excel data loaded - please check file location');
        console.log('📁 Expected file path:', path.resolve('./data/students_data_clean.xlsx'));
    } else {
        console.log(`✅ Excel data loaded: ${excelData.length} records`);
    }
});
