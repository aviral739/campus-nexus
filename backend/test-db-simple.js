const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "campus_nexus",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function testDatabase() {
    console.log('🔧 Testing database connection and data...');
    
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        
        // Test basic queries
        const [totalResult] = await connection.query('SELECT COUNT(*) as total FROM activity_log');
        const [assignmentResult] = await connection.query('SELECT COUNT(*) as assignments FROM activity_log WHERE activity_type = "assignment_submit"');
        
        console.log(`📊 Total activities: ${totalResult[0].total}`);
        console.log(`📋 Assignment submissions: ${assignmentResult[0].assignments}`);
        
        if (assignmentResult[0].assignments > 0) {
            console.log('✅ Assignment data exists - testing analytics query...');
            
            // Test the analytics query
            const [analyticsResult] = await connection.query(`
                SELECT 
                    s.student_id,
                    s.name,
                    COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END) as total_submissions,
                    COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_submissions
                FROM students s
                LEFT JOIN activity_log al ON s.student_id = al.student_id AND al.activity_type = 'assignment_submit'
                GROUP BY s.student_id, s.name
                ORDER BY s.name
                LIMIT 5
            `);
            
            console.log('📈 Analytics query results:');
            analyticsResult[0].forEach((student, index) => {
                const rate = student.total_submissions > 0 ? (student.early_submissions / student.total_submissions) * 100 : 0;
                const status = rate >= 70 ? '🟢 Excellent' : rate >= 50 ? '🟡 Good' : '🔴 Needs Help';
                console.log(`  ${index + 1}. ${student.name}: Total=${student.total_submissions}, Early=${student.early_submissions}, Rate=${rate.toFixed(1)}% ${status}`);
            });
            
            console.log('✅ Database and analytics working correctly!');
        } else {
            console.log('⚠️ No assignment data found');
        }
        
        connection.release();
        
    } catch (error) {
        console.error('❌ Database test failed:', error.message);
    } finally {
        await pool.end();
    }
}

testDatabase();
