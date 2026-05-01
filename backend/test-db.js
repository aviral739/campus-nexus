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
                    COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_submissions,
                    ROUND(COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) * 100.0 / COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END), 0) as early_rate_percentage
                FROM students s
                LEFT JOIN activity_log al ON s.student_id = al.student_id AND al.activity_type = 'assignment_submit'
                GROUP BY s.student_id, s.name
                ORDER BY s.name
                LIMIT 5
            `);
            
            console.log('📈 Analytics query results:');
            analyticsResult[0].forEach((student, index) => {
                const status = student.early_rate_percentage >= 70 ? '🟢 Excellent' : 
                              student.early_rate_percentage >= 50 ? '🟡 Good' : '🔴 Needs Help';
                console.log(`  ${index + 1}. ${student.name}: Total=${student.total_submissions}, Early=${student.early_submissions}, Rate=${student.early_rate_percentage}% ${status}`);
            });
            
            console.log('✅ Database and analytics working correctly!');
        } else {
            console.log('⚠️ No assignment data found - running FIX-DATABASE.js...');
        }
        
        connection.release();
        
    } catch (error) {
        console.error('❌ Database test failed:', error.message);
        console.log('\n🔧 Manual fix steps:');
        console.log('1. Make sure MySQL is running on port 3306');
        console.log('2. Run: node FIX-DATABASE.js');
        console.log('3. Check database credentials in db.js');
        console.log('4. Test with: node test-db.js');
    } finally {
        await pool.end();
    }
}

testDatabase();
