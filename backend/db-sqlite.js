const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// SQLite database configuration (no installation needed)
const dbPath = path.join(__dirname, '..', 'database', 'campus_nexus.db');

// Create database directory if it doesn't exist
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
    } else {
        console.log('✅ SQLite database connected successfully');
    }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Connection test
async function testConnection() {
    return new Promise((resolve, reject) => {
        db.get("SELECT 'SQLite connection successful' as status", (err, row) => {
            if (err) {
                console.error('❌ SQLite connection failed:', err.message);
                reject(false);
            } else {
                console.log('✅ SQLite connection test passed');
                resolve(true);
            }
        });
    });
}

// Enhanced query execution with error handling
async function executeQuery(query, params = []) {
    return new Promise((resolve, reject) => {
        db.all(query, params, (err, rows) => {
            if (err) {
                console.error('❌ Query execution failed:', err.message);
                console.log('📋 Query:', query);
                console.log('📋 Parameters:', params);
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

// Execute query that doesn't return rows (INSERT, UPDATE, DELETE)
async function executeNonQuery(query, params = []) {
    return new Promise((resolve, reject) => {
        db.run(query, params, function(err) {
            if (err) {
                console.error('❌ Query execution failed:', err.message);
                reject(err);
            } else {
                resolve({ 
                    success: true, 
                    changes: this.changes,
                    lastID: this.lastID 
                });
            }
        });
    });
}

// Initialize database schema
async function initializeDatabase() {
    try {
        console.log('🗄️ Initializing SQLite database...');
        
        // Create tables
        await executeNonQuery(`
            CREATE TABLE IF NOT EXISTS students (
                student_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                department TEXT NOT NULL,
                semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
                cgpa REAL NOT NULL CHECK (cgpa BETWEEN 0.0 AND 10.0),
                email TEXT UNIQUE,
                phone TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await executeNonQuery(`
            CREATE TABLE IF NOT EXISTS buildings (
                building_id INTEGER PRIMARY KEY AUTOINCREMENT,
                building_name TEXT NOT NULL UNIQUE,
                capacity INTEGER NOT NULL CHECK (capacity > 0),
                department TEXT NOT NULL,
                building_type TEXT NOT NULL CHECK (building_type IN ('Academic', 'Administrative', 'Laboratory', 'Library', 'Cafeteria', 'Sports', 'Hostel')),
                floor_count INTEGER DEFAULT 1 CHECK (floor_count > 0),
                location_x REAL,
                location_y REAL
            )
        `);

        await executeNonQuery(`
            CREATE TABLE IF NOT EXISTS courses (
                course_id TEXT PRIMARY KEY,
                course_name TEXT NOT NULL,
                faculty TEXT NOT NULL,
                department TEXT NOT NULL,
                credits INTEGER NOT NULL CHECK (credits BETWEEN 1 AND 6),
                semester_offered INTEGER CHECK (semester_offered BETWEEN 1 AND 8),
                course_type TEXT NOT NULL CHECK (course_type IN ('Core', 'Elective', 'Lab', 'Project')),
                max_students INTEGER DEFAULT 60 CHECK (max_students > 0)
            )
        `);

        await executeNonQuery(`
            CREATE TABLE IF NOT EXISTS activity_log (
                activity_id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL,
                building_id INTEGER NOT NULL,
                activity_type TEXT NOT NULL CHECK (activity_type IN ('entry', 'exit', 'assignment_submit', 'class_attendance', 'lab_usage', 'library_visit', 'cafeteria_visit', 'sports_activity', 'study_session', 'other')),
                description TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                due_date DATETIME,
                duration_minutes INTEGER,
                course_id TEXT,
                FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
                FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE RESTRICT ON UPDATE CASCADE,
                FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE SET NULL ON UPDATE CASCADE
            )
        `);

        await executeNonQuery(`
            CREATE TABLE IF NOT EXISTS student_location (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL,
                building_id INTEGER NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_active BOOLEAN DEFAULT 1,
                session_type TEXT DEFAULT 'study' CHECK (session_type IN ('study', 'class', 'lab', 'library', 'cafeteria', 'sports', 'other')),
                FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
                FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE RESTRICT ON UPDATE CASCADE
            )
        `);

        // Insert sample data if tables are empty
        const studentCount = await executeQuery('SELECT COUNT(*) as count FROM students');
        if (studentCount[0].count === 0) {
            await insertSampleData();
        }

        console.log('✅ SQLite database initialized successfully');
        return true;
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        return false;
    }
}

// Insert sample data
async function insertSampleData() {
    try {
        console.log('📊 Inserting sample data...');
        
        // Insert buildings
        await executeNonQuery(`
            INSERT INTO buildings (building_name, capacity, department, building_type, floor_count, location_x, location_y) VALUES
            ('Engineering Block', 500, 'Computer Science', 'Academic', 4, 420.00, 80.00),
            ('Library', 300, 'General', 'Library', 3, 140.00, 80.00),
            ('Lab Complex', 200, 'Computer Science', 'Laboratory', 2, 480.00, 220.00),
            ('Cafeteria', 150, 'General', 'Cafeteria', 1, 300.00, 200.00),
            ('Admin Block', 100, 'Administration', 'Administrative', 2, 110.00, 220.00),
            ('Sports Complex', 250, 'Physical Education', 'Sports', 1, 600.00, 150.00),
            ('Hostel Block A', 400, 'Student Affairs', 'Hostel', 5, 200.00, 350.00)
        `);

        // Insert courses
        await executeNonQuery(`
            INSERT INTO courses (course_id, course_name, faculty, department, credits, semester_offered, course_type, max_students) VALUES
            ('CS101', 'Data Structures', 'Dr. Smith', 'Computer Science', 4, 3, 'Core', 60),
            ('CS102', 'Algorithms', 'Dr. Johnson', 'Computer Science', 4, 4, 'Core', 60),
            ('CS201', 'Database Systems', 'Dr. Williams', 'Computer Science', 3, 5, 'Core', 50),
            ('CS202', 'Web Development', 'Dr. Brown', 'Computer Science', 3, 5, 'Elective', 40),
            ('CS301', 'Machine Learning', 'Dr. Davis', 'Computer Science', 4, 7, 'Elective', 35)
        `);

        // Insert students
        await executeNonQuery(`
            INSERT INTO students (student_id, name, department, semester, cgpa, email, phone) VALUES
            ('CS2024001', 'Rahul Sharma', 'Computer Science', 3, 8.5, 'rahul.sharma@campus.edu', '9876543210'),
            ('CS2024002', 'Priya Nair', 'Computer Science', 3, 7.8, 'priya.nair@campus.edu', '9876543211'),
            ('CS2024003', 'Arjun Mehta', 'Computer Science', 3, 6.9, 'arjun.mehta@campus.edu', '9876543212'),
            ('CS2024004', 'Neha Kapoor', 'Computer Science', 3, 9.2, 'neha.kapoor@campus.edu', '9876543213'),
            ('CS2024005', 'Kabir Verma', 'Computer Science', 3, 7.5, 'kabir.verma@campus.edu', '9876543214'),
            ('CS2024006', 'Anjali Patel', 'Computer Science', 3, 8.1, 'anjali.patel@campus.edu', '9876543215'),
            ('CS2024007', 'Vikram Singh', 'Computer Science', 3, 7.3, 'vikram.singh@campus.edu', '9876543216'),
            ('CS2024008', 'Meera Iyer', 'Computer Science', 3, 8.8, 'meera.iyer@campus.edu', '9876543217'),
            ('CS2024009', 'Karan Kapoor', 'Computer Science', 3, 7.6, 'karan.kapoor@campus.edu', '9876543218'),
            ('CS2024010', 'Sneha Reddy', 'Computer Science', 3, 9.5, 'sneha.reddy@campus.edu', '9876543219')
        `);

        // Insert sample activities
        const activities = [
            ['CS2024001', 1, 'assignment_submit', 'submitted Data Structures assignment', new Date('2024-03-15 10:30:00'), new Date('2024-03-16 23:59:59')],
            ['CS2024001', 1, 'assignment_submit', 'submitted Algorithms assignment', new Date('2024-03-14 15:45:00'), new Date('2024-03-15 23:59:59')],
            ['CS2024002', 2, 'assignment_submit', 'submitted Computer Networks assignment', new Date('2024-03-16 22:30:00'), new Date('2024-03-15 23:59:59')],
            ['CS2024003', 1, 'assignment_submit', 'submitted Operating Systems assignment', new Date('2024-03-12 14:15:00'), new Date('2024-03-14 23:59:59')],
            ['CS2024004', 3, 'assignment_submit', 'submitted Thermodynamics assignment', new Date('2024-03-10 11:00:00'), new Date('2024-03-15 23:59:59')],
            ['CS2024005', 4, 'assignment_submit', 'submitted Machine Learning assignment', new Date('2024-03-08 15:20:00'), new Date('2024-03-12 23:59:59')]
        ];

        for (const [student_id, building_id, activity_type, description, timestamp, due_date] of activities) {
            await executeNonQuery(`
                INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [student_id, building_id, activity_type, description, timestamp, due_date]);
        }

        console.log('✅ Sample data inserted successfully');
        
    } catch (error) {
        console.error('❌ Error inserting sample data:', error.message);
    }
}

// Production-ready assignment behavior analytics
async function getAssignmentBehaviorAnalytics() {
    try {
        console.log('📊 Processing SQLite assignment analytics...');
        
        const query = `
            SELECT 
                s.student_id,
                s.name,
                s.department,
                s.cgpa,
                COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END) as total_submissions,
                COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_submissions,
                ROUND(
                    COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) * 100.0 / 
                    NULLIF(COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END), 0), 1
                ) as early_rate_percentage
            FROM students s
            LEFT JOIN activity_log al ON s.student_id = al.student_id
            GROUP BY s.student_id, s.name, s.department, s.cgpa
            ORDER BY s.name
        `;
        
        const results = await executeQuery(query);
        
        console.log(`📈 Analytics computed for ${results.length} students`);
        
        // Log performance metrics
        results.forEach((student, index) => {
            const status = student.early_rate_percentage >= 70 ? '🟢 Excellent' : 
                          student.early_rate_percentage >= 50 ? '🟡 Good' : '🔴 Needs Help';
            console.log(`  ${index + 1}. ${student.name}: Total=${student.total_submissions}, Early=${student.early_submissions}, Rate=${student.early_rate_percentage}% ${status}`);
        });
        
        return results;
        
    } catch (error) {
        console.error('❌ Error in getAssignmentBehaviorAnalytics:', error.message);
        throw error;
    }
}

// Real-time building occupancy
async function getBuildingOccupancy(timeWindowMinutes = 30) {
    try {
        const query = `
            SELECT 
                b.building_id,
                b.building_name,
                b.capacity,
                COUNT(DISTINCT sl.student_id) as current_occupancy,
                ROUND(COUNT(DISTINCT sl.student_id) * 100.0 / b.capacity, 2) as occupancy_rate,
                b.building_type
            FROM buildings b
            LEFT JOIN student_location sl ON b.building_id = sl.building_id 
                AND sl.is_active = 1 
                AND sl.timestamp >= datetime('now', '-${timeWindowMinutes} minutes')
            GROUP BY b.building_id, b.building_name, b.capacity, b.building_type
            ORDER BY occupancy_rate DESC
        `;
        
        return await executeQuery(query);
    } catch (error) {
        console.error('❌ Error in getBuildingOccupancy:', error.message);
        throw error;
    }
}

// Student activity trends
async function getStudentActivityTrends(studentId, daysBack = 7) {
    try {
        const query = `
            SELECT 
                DATE(al.timestamp) as activity_date,
                COUNT(*) as daily_activities,
                COUNT(DISTINCT al.building_id) as buildings_visited,
                COUNT(DISTINCT al.activity_type) as activity_types,
                GROUP_CONCAT(DISTINCT al.activity_type) as activity_list
            FROM activity_log al
            WHERE al.student_id = ?
                AND al.timestamp >= date('now', '-${daysBack} days')
            GROUP BY DATE(al.timestamp)
            ORDER BY activity_date DESC
        `;
        
        return await executeQuery(query, [studentId]);
    } catch (error) {
        console.error('❌ Error in getStudentActivityTrends:', error.message);
        throw error;
    }
}

// Department-wise statistics
async function getDepartmentStatistics() {
    try {
        const query = `
            SELECT 
                s.department,
                COUNT(*) as total_students,
                AVG(s.cgpa) as avg_cgpa,
                COUNT(DISTINCT al.building_id) as buildings_used,
                COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END) as total_assignments,
                COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_assignments
            FROM students s
            LEFT JOIN activity_log al ON s.student_id = al.student_id
            GROUP BY s.department
            ORDER BY total_students DESC
        `;
        
        return await executeQuery(query);
    } catch (error) {
        console.error('❌ Error in getDepartmentStatistics:', error.message);
        throw error;
    }
}

// Batch insert for activity logging
async function logActivities(activities) {
    if (!activities || activities.length === 0) {
        return [];
    }
    
    try {
        const results = [];
        
        for (const activity of activities) {
            const result = await executeNonQuery(`
                INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date, course_id)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
                activity.student_id,
                activity.building_id,
                activity.activity_type,
                activity.description || null,
                activity.timestamp || new Date().toISOString(),
                activity.due_date || null,
                activity.course_id || null
            ]);
            
            results.push(result);
        }
        
        console.log(`✅ Batch inserted ${activities.length} activities`);
        return results;
        
    } catch (error) {
        console.error('❌ Error in logActivities:', error.message);
        throw error;
    }
}

// Health check with database metrics
async function getDatabaseHealth() {
    try {
        const queries = [
            'SELECT COUNT(*) as total_students FROM students',
            'SELECT COUNT(*) as total_buildings FROM buildings',
            'SELECT COUNT(*) as total_activities FROM activity_log',
            'SELECT COUNT(*) as assignment_submissions FROM activity_log WHERE activity_type = "assignment_submit"',
            'SELECT COUNT(*) as active_locations FROM student_location WHERE is_active = 1'
        ];
        
        const results = await Promise.all(queries.map(query => executeQuery(query)));
        
        return {
            status: 'healthy',
            timestamp: new Date(),
            database: 'SQLite',
            database_path: dbPath,
            metrics: {
                totalStudents: results[0][0].total_students,
                totalBuildings: results[1][0].total_buildings,
                totalActivities: results[2][0].total_activities,
                assignmentSubmissions: results[3][0].assignment_submissions,
                activeLocations: results[4][0].active_locations
            }
        };
        
    } catch (error) {
        console.error('❌ Error in getDatabaseHealth:', error.message);
        return {
            status: 'unhealthy',
            error: error.message,
            timestamp: new Date()
        };
    }
}

// Graceful shutdown
async function closePool() {
    return new Promise((resolve) => {
        db.close((err) => {
            if (err) {
                console.error('❌ Error closing database:', err.message);
            } else {
                console.log('✅ SQLite database closed gracefully');
            }
            resolve();
        });
    });
}

// Export all functions
module.exports = {
    db,
    dbPath,
    testConnection,
    executeQuery,
    executeNonQuery,
    initializeDatabase,
    getAssignmentBehaviorAnalytics,
    getBuildingOccupancy,
    getStudentActivityTrends,
    getDepartmentStatistics,
    logActivities,
    getDatabaseHealth,
    closePool
};
