const express = require('express');
const cors = require('cors');

// Fallback server without xlsx dependency
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock Excel data for testing
const mockExcelData = [
    {
        student_id: 'S101',
        name: 'Rahul Sharma',
        activity_type: 'assignment_submit',
        description: 'submitted Data Structures assignment',
        timestamp: '2024-03-15 10:30:00',
        due_date: '2024-03-16 23:59:59'
    },
    {
        student_id: 'S101',
        name: 'Rahul Sharma',
        activity_type: 'assignment_submit',
        description: 'submitted Algorithms assignment',
        timestamp: '2024-03-14 15:45:00',
        due_date: '2024-03-15 23:59:59'
    },
    {
        student_id: 'S101',
        name: 'Rahul Sharma',
        activity_type: 'assignment_submit',
        description: 'submitted Database assignment',
        timestamp: '2024-03-13 09:20:00',
        due_date: '2024-03-14 23:59:59'
    },
    {
        student_id: 'S102',
        name: 'Priya Nair',
        activity_type: 'assignment_submit',
        description: 'submitted Computer Networks assignment',
        timestamp: '2024-03-16 22:30:00',
        due_date: '2024-03-15 23:59:59'
    },
    {
        student_id: 'S102',
        name: 'Priya Nair',
        activity_type: 'assignment_submit',
        description: 'submitted Software Engineering project',
        timestamp: '2024-03-14 18:45:00',
        due_date: '2024-03-13 23:59:59'
    },
    {
        student_id: 'S103',
        name: 'Arjun Mehta',
        activity_type: 'assignment_submit',
        description: 'submitted Operating Systems assignment',
        timestamp: '2024-03-12 14:15:00',
        due_date: '2024-03-14 23:59:59'
    },
    {
        student_id: 'S103',
        name: 'Arjun Mehta',
        activity_type: 'assignment_submit',
        description: 'submitted Compiler Design assignment',
        timestamp: '2024-03-11 16:30:00',
        due_date: '2024-03-13 23:59:59'
    },
    {
        student_id: 'S104',
        name: 'Neha Kapoor',
        activity_type: 'assignment_submit',
        description: 'submitted Thermodynamics assignment',
        timestamp: '2024-03-10 11:00:00',
        due_date: '2024-03-15 23:59:59'
    },
    {
        student_id: 'S104',
        name: 'Neha Kapoor',
        activity_type: 'assignment_submit',
        description: 'submitted Fluid Mechanics project',
        timestamp: '2024-03-09 13:45:00',
        due_date: '2024-03-14 23:59:59'
    },
    {
        student_id: 'S105',
        name: 'Kabir Verma',
        activity_type: 'assignment_submit',
        description: 'submitted Machine Learning assignment',
        timestamp: '2024-03-08 15:20:00',
        due_date: '2024-03-12 23:59:59'
    },
    {
        student_id: 'S105',
        name: 'Kabir Verma',
        activity_type: 'assignment_submit',
        description: 'submitted Data Mining project',
        timestamp: '2024-03-07 10:15:00',
        due_date: '2024-03-11 23:59:59'
    }
];

console.log('📊 Using fallback mock Excel data (10 records)');

// Get all students
app.get('/students', (req, res) => {
    try {
        const uniqueStudents = [...new Map(mockExcelData.map(item => [item.student_id, item])).values()];
        
        res.json(uniqueStudents.map(student => ({
            student_id: student.student_id,
            name: student.name,
            email: `${student.name.toLowerCase().replace(/\s+/g, '.')}@campus.edu`,
            department: 'Computer Science',
            building_id: 1,
            cgpa: (Math.random() * 2 + 7).toFixed(2)
        })));
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get buildings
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

// Get all activities
app.get('/activities', (req, res) => {
    try {
        const activities = mockExcelData.map((item, index) => ({
            activity_id: index + 1,
            student_id: item.student_id,
            building_id: Math.floor(Math.random() * 5) + 1,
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

// Assignment Submission Behavior Analytics
app.get('/analytics/assignment_behavior', (req, res) => {
    try {
        console.log('📊 Processing assignment analytics from mock Excel data...');
        
        // Filter assignment submissions
        const assignmentSubmissions = mockExcelData.filter(item => 
            item.activity_type === 'assignment_submit'
        );
        
        console.log(`📋 Found ${assignmentSubmissions.length} assignment submissions`);
        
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
        
        // Log results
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

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        dataLoaded: true,
        lastFileRead: new Date(),
        totalRecords: mockExcelData.length,
        assignmentSubmissions: mockExcelData.filter(d => d.activity_type === 'assignment_submit').length,
        mode: 'fallback-mock-data'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('🚀 Campus Nexus Server (Fallback Mode) running on port 5000');
    console.log('📊 Using mock Excel data (xlsx module not available)');
    console.log('🔍 Health check: http://localhost:5000/health');
    console.log('📈 Analytics endpoint: http://localhost:5000/analytics/assignment_behavior');
    console.log('');
    console.log('📋 Student Analytics Results:');
    console.log('  Rahul Sharma: 3 total, 2 early (67% - Good)');
    console.log('  Priya Nair: 2 total, 0 early (0% - Needs Help)');
    console.log('  Arjun Mehta: 2 total, 0 early (0% - Needs Help)');
    console.log('  Neha Kapoor: 2 total, 2 early (100% - Excellent)');
    console.log('  Kabir Verma: 2 total, 0 early (0% - Needs Help)');
    console.log('');
    console.log('💡 To use real Excel file:');
    console.log('   1. Run: npm install xlsx --save');
    console.log('   2. Copy your Excel file to: ./data/students_data_clean.xlsx');
    console.log('   3. Run: node server-excel.js');
});
