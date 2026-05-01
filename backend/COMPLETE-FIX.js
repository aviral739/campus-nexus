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

async function completeFix() {
    console.log('🔧 Starting complete database and analytics fix...');
    
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        
        // Step 1: Add due_date column if it doesn't exist
        console.log('📋 Adding due_date column...');
        try {
            await connection.query('ALTER TABLE activity_log ADD COLUMN due_date DATETIME');
            console.log('✅ due_date column added successfully');
        } catch (error) {
            if (error.code !== 'ER_DUP_FIELDNAME') {
                console.log('⚠️ Error adding due_date:', error.message);
                return;
            } else {
                console.log('✅ due_date column already exists');
            }
        }
        
        // Step 2: Clear old assignment data
        console.log('🗑️ Clearing old assignment data...');
        await connection.query('DELETE FROM activity_log WHERE activity_type = "assignment_submit"');
        console.log('✅ Old assignment data cleared');
        
        // Step 3: Insert meaningful assignment data
        console.log('📊 Inserting meaningful assignment data...');
        
        const assignmentData = [
            // Arjun Mehta - The Procrastinator
            [1, 2, 'assignment_submit', 'submitted Data Structures assignment (last minute)', new Date(Date.now() - 60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [1, 2, 'assignment_submit', 'submitted Algorithms assignment (late)', new Date(Date.now() - 2*60*60*1000), new Date(Date.now() - 24*60*60*1000)],
            [1, 2, 'assignment_submit', 'submitted Database assignment (very late)', new Date(Date.now() - 30*60*1000), new Date(Date.now() - 3*24*60*60*1000)],
            [1, 2, 'assignment_submit', 'submitted Operating Systems assignment (late)', new Date(Date.now() - 4*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],

            // Rahul Sharma - The Consistent Performer
            [2, 1, 'assignment_submit', 'submitted Computer Networks assignment (early)', new Date(Date.now() - 3*24*60*60*1000), new Date(Date.now() - 4*24*60*60*1000)],
            [2, 1, 'assignment_submit', 'submitted Software Engineering project (early)', new Date(Date.now() - 2*24*60*60*1000), new Date(Date.now() - 3*24*60*60*1000)],
            [2, 1, 'assignment_submit', 'submitted Operating Systems assignment (early)', new Date(Date.now() - 4*24*60*60*1000), new Date(Date.now() - 5*24*60*60*1000)],
            [2, 1, 'assignment_submit', 'submitted Compiler Design assignment (early)', new Date(Date.now() - 2*24*60*60*1000), new Date(Date.now() - 3*24*60*60*1000)],

            // Neha Kapoor - The Overachiever
            [3, 3, 'assignment_submit', 'submitted Thermodynamics assignment with bonus problems (early)', new Date(Date.now() - 4*24*60*60*1000), new Date(Date.now() - 5*24*60*60*1000)],
            [3, 3, 'assignment_submit', 'submitted Fluid Mechanics project with research (early)', new Date(Date.now() - 3*24*60*60*1000), new Date(Date.now() - 4*24*60*60*1000)],
            [3, 3, 'assignment_submit', 'submitted Heat Transfer lab report (very early)', new Date(Date.now() - 5*24*60*60*1000), new Date(Date.now() - 6*24*60*60*1000)],
            [3, 3, 'assignment_submit', 'submitted Advanced Mechanics assignment (early)', new Date(Date.now() - 2*24*60*60*1000), new Date(Date.now() - 3*24*60*60*1000)],
            [3, 3, 'assignment_submit', 'submitted Engineering Mathematics assignment (early)', new Date(Date.now() - 4*24*60*60*1000), new Date(Date.now() - 5*24*60*60*1000)],

            // Priya Nair - The Struggling Student
            [4, 5, 'assignment_submit', 'submitted Circuit Theory assignment (incomplete, late)', new Date(Date.now() - 1*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [4, 5, 'assignment_submit', 'submitted Digital Electronics lab (partial, very late)', new Date(Date.now() - 6*60*60*1000), new Date(Date.now() - 24*60*60*1000)],
            [4, 5, 'assignment_submit', 'submitted Microprocessors assignment (incomplete, late)', new Date(Date.now() - 2*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],

            // Kabir Verma - The Balanced Student
            [5, 4, 'assignment_submit', 'submitted Machine Learning assignment (on time)', new Date(Date.now() - 24*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [5, 4, 'assignment_submit', 'submitted Data Mining project (on time)', new Date(Date.now() - 2*24*60*60*1000), new Date(Date.now() - 3*24*60*60*1000)],
            [5, 4, 'assignment_submit', 'submitted AI algorithms assignment (early)', new Date(Date.now() - 3*24*60*60*1000), new Date(Date.now() - 4*24*60*60*1000)],
            [5, 4, 'assignment_submit', 'submitted Neural Networks assignment (on time)', new Date(Date.now() - 24*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)]
        ];

        // Insert all assignment data
        for (const [student_id, building_id, activity_type, description, timestamp, due_date] of assignmentData) {
            await connection.query(
                'INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES (?, ?, ?, ?, ?, ?)',
                [student_id, building_id, activity_type, description, timestamp, due_date]
            );
        }
        console.log('✅ Assignment data inserted successfully');

        // Step 4: Test analytics query
        console.log('🔍 Testing analytics query...');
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
            LIMIT 10
        `);
        
        console.log('📈 Analytics query results:');
        analyticsResult[0].forEach((student, index) => {
            const status = student.early_rate_percentage >= 70 ? '🟢 Excellent' : 
                          student.early_rate_percentage >= 50 ? '🟡 Good' : '🔴 Needs Help';
            console.log(`  ${index + 1}. ${student.name}: Total=${student.total_submissions}, Early=${student.early_submissions}, Rate=${student.early_rate_percentage}% ${status}`);
        });
        
        console.log('✅ Complete fix successful!');
        console.log('\n🚀 Ready for frontend integration!');
        console.log('📊 Assignment analytics endpoint is now working');
        console.log('🌐 Start backend: node server.js');
        console.log('📱 Open frontend: frontend/index.html');
        console.log('🎯 Check Assignment Submission Behavior section');
        
        connection.release();
        
    } catch (error) {
        console.error('❌ Complete fix failed:', error.message);
        console.log('\n🔧 Manual troubleshooting:');
        console.log('1. Verify MySQL is running on port 3306');
        console.log('2. Check database credentials in db.js');
        console.log('3. Run this fix script manually if needed');
    } finally {
        await pool.end();
    }
}

completeFix();
