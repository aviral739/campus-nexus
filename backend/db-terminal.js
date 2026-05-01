const mysql = require('mysql2/promise');

// Terminal-only MySQL configuration
const pool = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "", // Will be set by user during MySQL installation
    database: "campus_nexus",
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0
});

// Connection test with retry logic
async function testConnection(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const connection = await pool.getConnection();
            console.log('✅ Terminal MySQL connected successfully to campus_nexus');
            connection.release();
            return true;
        } catch (error) {
            console.error(`❌ Connection attempt ${i + 1} failed:`, error.message);
            if (error.code === 'ECONNREFUSED') {
                console.log('🔧 MySQL server is not running!');
                console.log('💡 Please start MySQL service:');
                console.log('   Windows: Run "services.msc" and start "MySQL"');
                console.log('   Or: net start mysql');
                console.log('   Or: mysqld --console');
            }
            if (error.code === 'ER_ACCESS_DENIED_ERROR') {
                console.log('🔧 MySQL access denied!');
                console.log('💡 Please check your MySQL credentials:');
                console.log('   1. Verify MySQL root password');
                console.log('   2. Try: mysql -u root -p');
                console.log('   3. Update password in db-terminal.js if needed');
            }
            if (i === maxRetries - 1) {
                console.error('🔧 MySQL connection failed after all retries');
                return false;
            }
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }
}

// Enhanced query execution with error handling
async function executeQuery(query, params = []) {
    try {
        const [rows] = await pool.execute(query, params);
        return rows;
    } catch (error) {
        console.error('❌ Query execution failed:', error.message);
        console.log('📋 Query:', query);
        console.log('📋 Parameters:', params);
        throw error;
    }
}

// Production-ready assignment behavior analytics
async function getAssignmentBehaviorAnalytics() {
    try {
        console.log('📊 Processing terminal assignment analytics...');
        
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
                AND sl.is_active = TRUE 
                AND sl.timestamp >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
            GROUP BY b.building_id, b.building_name, b.capacity, b.building_type
            ORDER BY occupancy_rate DESC
        `;
        
        return await executeQuery(query, [timeWindowMinutes]);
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
                GROUP_CONCAT(DISTINCT al.activity_type ORDER BY al.activity_type) as activity_list
            FROM activity_log al
            WHERE al.student_id = ?
                AND al.timestamp >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
            GROUP BY DATE(al.timestamp)
            ORDER BY activity_date DESC
        `;
        
        return await executeQuery(query, [studentId, daysBack]);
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

// Batch insert for activity logging (performance optimized)
async function logActivities(activities) {
    if (!activities || activities.length === 0) {
        return [];
    }
    
    try {
        const query = `
            INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date, course_id)
            VALUES ?
        `;
        
        const values = activities.map(activity => [
            activity.student_id,
            activity.building_id,
            activity.activity_type,
            activity.description || null,
            activity.timestamp || new Date(),
            activity.due_date || null,
            activity.course_id || null
        ]);
        
        const result = await pool.execute(query, [values]);
        console.log(`✅ Batch inserted ${activities.length} activities`);
        return result;
        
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
            'SELECT COUNT(*) as active_locations FROM student_location WHERE is_active = TRUE'
        ];
        
        const results = await Promise.all(queries.map(query => executeQuery(query)));
        
        return {
            status: 'healthy',
            timestamp: new Date(),
            metrics: {
                totalStudents: results[0][0].total_students,
                totalBuildings: results[1][0].total_buildings,
                totalActivities: results[2][0].total_activities,
                assignmentSubmissions: results[3][0].assignment_submissions,
                activeLocations: results[4][0].active_locations
            },
            connections: {
                active: pool._allConnections.length,
                free: pool._freeConnections.length,
                total: pool._connectionLimit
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
    try {
        await pool.end();
        console.log('✅ Database pool closed gracefully');
    } catch (error) {
        console.error('❌ Error closing database pool:', error.message);
    }
}

// Export all functions
module.exports = {
    pool,
    testConnection,
    executeQuery,
    getAssignmentBehaviorAnalytics,
    getBuildingOccupancy,
    getStudentActivityTrends,
    getDepartmentStatistics,
    logActivities,
    getDatabaseHealth,
    closePool
};
