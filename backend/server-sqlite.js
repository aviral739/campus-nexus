const express = require('express');
const cors = require('cors');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const db = require('./db-sqlite');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, '..')));
app.use('/database-manager', express.static(path.join(__dirname, '..', 'database-manager')));

// Global variables for Excel data
let excelData = [];
let lastFileRead = null;

/* ── Load Excel Data with SQLite Error Handling ───────────────────────── */
function loadExcelData() {
    try {
        const filePath = "./data/students_data_clean.xlsx";
        
        if (!fs.existsSync(filePath)) {
            console.log('⚠️ Excel file not found, using SQLite database only');
            excelData = [];
            return;
        }

        console.log('📊 Loading Excel data from:', filePath);
        
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        console.log(`✅ Loaded ${jsonData.length} records from Excel`);
        
        excelData = jsonData.map(row => ({
            student_id: row.student_id || row.Student_ID || row['Student ID'] || '',
            name: row.name || row.Name || row.Student_Name || row['Student Name'] || '',
            activity_type: row.activity_type || row.Activity_Type || row['Activity Type'] || '',
            description: row.description || row.Description || '',
            timestamp: row.timestamp || row.Timestamp || new Date().toISOString(),
            due_date: row.due_date || row.Due_Date || row['Due Date'] || new Date().toISOString()
        }));
        
        lastFileRead = new Date();
        
    } catch (error) {
        console.error('❌ Error loading Excel data:', error.message);
        excelData = [];
    }
}

/* ── Initialize Database and Load Data ─────────────────────────────────── */
async function initializeServer() {
    console.log('🚀 Initializing Campus Nexus SQLite Server...');
    
    // Test database connection
    const dbConnected = await db.testConnection();
    if (!dbConnected) {
        console.log('❌ Failed to connect to SQLite database');
        process.exit(1);
    }
    
    // Initialize database schema
    const dbInitialized = await db.initializeDatabase();
    if (!dbInitialized) {
        console.log('❌ Failed to initialize SQLite database');
        process.exit(1);
    }
    
    // Load Excel data
    loadExcelData();
    
    console.log('✅ SQLite server initialization complete');
}

/* ── SQLite Routes ─────────────────────────────────────────────────── */

// Enhanced students endpoint with SQLite data
app.get('/students', async (req, res) => {
    try {
        const query = `
            SELECT 
                student_id,
                name,
                department,
                semester,
                cgpa,
                email,
                phone
            FROM students
            ORDER BY name
        `;
        
        const students = await db.executeQuery(query);
        
        // Add building assignments for campus map (from activity_log)
        for (let student of students) {
            const buildingQuery = `
                SELECT building_id 
                FROM activity_log 
                WHERE student_id = ? 
                ORDER BY timestamp DESC 
                LIMIT 1
            `;
            const buildingResult = await db.executeQuery(buildingQuery, [student.student_id]);
            student.building_id = buildingResult.length > 0 ? buildingResult[0].building_id : 1;
        }
        
        res.json(students);
        
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add new student
app.post('/students', async (req, res) => {
    try {
        const { student_id, name, department, semester, cgpa, email, phone } = req.body;
        
        const result = await db.executeNonQuery(`
            INSERT INTO students (student_id, name, department, semester, cgpa, email, phone)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [student_id, name, department, semester, cgpa, email, phone]);
        
        res.json({ 
            success: true, 
            message: 'Student added successfully',
            studentId: result.lastID
        });
        
    } catch (error) {
        console.error('Error adding student:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Enhanced buildings endpoint with real-time occupancy
app.get('/buildings', async (req, res) => {
    try {
        const query = `
            SELECT 
                building_id,
                building_name,
                capacity,
                department,
                building_type,
                location_x,
                location_y
            FROM buildings
            ORDER BY building_name
        `;
        
        const buildings = await db.executeQuery(query);
        
        // Add real-time occupancy data
        const occupancyData = await db.getBuildingOccupancy(30);
        
        const buildingsWithOccupancy = buildings.map(building => {
            const occupancy = occupancyData.find(o => o.building_id === building.building_id);
            return {
                ...building,
                current_occupancy: occupancy ? occupancy.current_occupancy : 0,
                occupancy_rate: occupancy ? occupancy.occupancy_rate : 0
            };
        });
        
        res.json(buildingsWithOccupancy);
        
    } catch (error) {
        console.error('Error fetching buildings:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Enhanced activities endpoint with filtering
app.get('/activities', async (req, res) => {
    try {
        const { limit = 50, activity_type, student_id } = req.query;
        
        let query = `
            SELECT 
                al.activity_id,
                al.student_id,
                al.building_id,
                al.activity_type,
                al.description,
                al.timestamp,
                al.due_date,
                s.name as student_name,
                b.building_name
            FROM activity_log al
            LEFT JOIN students s ON al.student_id = s.student_id
            LEFT JOIN buildings b ON al.building_id = b.building_id
            WHERE 1=1
        `;
        
        const params = [];
        
        if (activity_type) {
            query += ' AND al.activity_type = ?';
            params.push(activity_type);
        }
        
        if (student_id) {
            query += ' AND al.student_id = ?';
            params.push(student_id);
        }
        
        query += ' ORDER BY al.timestamp DESC LIMIT ?';
        params.push(parseInt(limit));
        
        const activities = await db.executeQuery(query, params);
        res.json(activities);
        
    } catch (error) {
        console.error('Error fetching activities:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/* ── Main Assignment Behavior Analytics Endpoint (SQLite) ───────────── */
app.get('/analytics/assignment_behavior', async (req, res) => {
    try {
        console.log('📊 Processing SQLite assignment analytics...');
        
        // Try SQLite database first
        let analyticsData = await db.getAssignmentBehaviorAnalytics();
        
        // If no data in SQLite DB, fall back to Excel
        if (analyticsData.length === 0 && excelData.length > 0) {
            console.log('📊 Using Excel data as fallback...');
            
            const assignmentSubmissions = excelData.filter(item => 
                item.activity_type === 'assignment_submit'
            );
            
            const groupedData = assignmentSubmissions.reduce((acc, submission) => {
                const studentId = submission.student_id;
                const studentName = submission.name;
                
                if (!acc[studentId]) {
                    acc[studentId] = {
                        student_id: studentId,
                        name: studentName,
                        total_submissions: 0,
                        early_submissions: 0
                    };
                }
                
                acc[studentId].total_submissions++;
                
                if (submission.timestamp && submission.due_date) {
                    const submissionTime = new Date(submission.timestamp);
                    const dueTime = new Date(submission.due_date);
                    
                    if (submissionTime < dueTime) {
                        acc[studentId].early_submissions++;
                    }
                }
                
                return acc;
            }, {});
            
            analyticsData = Object.values(groupedData)
                .map(student => ({
                    student_id: student.student_id,
                    name: student.name,
                    total_submissions: student.total_submissions,
                    early_submissions: student.early_submissions
                }))
                .sort((a, b) => a.name.localeCompare(b.name));
        }
        
        console.log(`📈 Analytics computed for ${analyticsData.length} students`);
        
        res.json(analyticsData);
        
    } catch (error) {
        console.error('❌ Error processing assignment analytics:', error.message);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/* ── Additional SQLite Analytics Endpoints ───────────────────────────── */

// Building occupancy analytics
app.get('/analytics/building_occupancy', async (req, res) => {
    try {
        const { time_window = 30 } = req.query;
        const occupancyData = await db.getBuildingOccupancy(parseInt(time_window));
        res.json(occupancyData);
    } catch (error) {
        console.error('Error fetching building occupancy:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Department statistics
app.get('/analytics/department_stats', async (req, res) => {
    try {
        const deptStats = await db.getDepartmentStatistics();
        res.json(deptStats);
    } catch (error) {
        console.error('Error fetching department statistics:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Student activity trends
app.get('/analytics/student_trends/:student_id', async (req, res) => {
    try {
        const { student_id } = req.params;
        const { days = 7 } = req.query;
        
        const trends = await db.getStudentActivityTrends(student_id, parseInt(days));
        res.json(trends);
        
    } catch (error) {
        console.error('Error fetching student trends:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/* ── Activity Logging Endpoint (SQLite) ─────────────────────────────── */
app.post('/activities', async (req, res) => {
    try {
        const activities = Array.isArray(req.body) ? req.body : [req.body];
        
        if (activities.length === 0) {
            return res.status(400).json({ error: 'No activities provided' });
        }
        
        const result = await db.logActivities(activities);
        res.json({ 
            success: true, 
            inserted: activities.length,
            message: 'Activities logged successfully'
        });
        
    } catch (error) {
        console.error('Error logging activities:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/* ── Enhanced Health Check Endpoint (SQLite) ─────────────────────────── */
app.get('/health', async (req, res) => {
    try {
        const dbHealth = await db.getDatabaseHealth();
        
        const health = {
            status: 'ok',
            timestamp: new Date(),
            version: '1.0.0 SQLite',
            data_sources: {
                database: dbHealth.status,
                database_type: 'SQLite',
                database_path: dbHealth.database_path,
                excel: excelData.length > 0 ? 'loaded' : 'not_available',
                excel_records: excelData.length,
                last_excel_read: lastFileRead
            },
            database_metrics: dbHealth.metrics,
            analytics: {
                assignment_behavior: dbHealth.metrics.assignmentSubmissions > 0,
                building_occupancy: dbHealth.metrics.activeLocations > 0,
                real_time_updates: true
            }
        };
        
        res.json(health);
        
    } catch (error) {
        console.error('Error in health check:', error);
        res.status(500).json({ 
            status: 'error', 
            error: error.message,
            timestamp: new Date()
        });
    }
});

/* ── Graceful Shutdown Handling ─────────────────────────────────────────── */
process.on('SIGINT', async () => {
    console.log('\n🔄 Shutting down gracefully...');
    await db.closePool();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🔄 Shutting down gracefully...');
    await db.closePool();
    process.exit(0);
});

/* ── Start SQLite Server ─────────────────────────────────────────────── */
initializeServer().then(() => {
    app.listen(PORT, () => {
        console.log('🚀 Campus Nexus SQLite Server running on port 5000');
        console.log('📊 Database: SQLite (No installation required!)');
        console.log('📈 Analytics: Real-time processing enabled');
        console.log('🗄️ Database Manager: http://localhost:5000/database-manager/');
        console.log('🔍 Health check: http://localhost:5000/health');
        console.log('📊 Assignment analytics: http://localhost:5000/analytics/assignment_behavior');
        console.log('🏢 Building occupancy: http://localhost:5000/analytics/building_occupancy');
        console.log('📚 Department stats: http://localhost:5000/analytics/department_stats');
        console.log('');
        console.log('✅ SQLite server ready for real-time analytics!');
        console.log('🗄️ Beautiful database interface available at: http://localhost:5000/database-manager/');
        console.log('🌐 No MySQL installation required - SQLite works everywhere!');
        console.log('📁 Database file: database/campus_nexus.db');
    });
}).catch(error => {
    console.error('❌ Failed to start SQLite server:', error.message);
    process.exit(1);
});
