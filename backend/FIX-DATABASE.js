/**
 * FIX-DATABASE.js - Complete Database Setup Script
 * Fixes schema, adds meaningful data, and verifies everything works
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Database configuration
const pool = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "campus_nexus",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function fixDatabase() {
    console.log('🔧 Starting complete database fix...');
    
    try {
        // Step 1: Test connection
        console.log('📡 Testing database connection...');
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        connection.release();

        // Step 2: Update schema - add due_date column
        console.log('📋 Adding due_date column to activity_log table...');
        try {
            await pool.query('ALTER TABLE activity_log ADD COLUMN due_date DATETIME');
            console.log('✅ due_date column added');
        } catch (error) {
            if (error.code !== 'ER_DUP_FIELDNAME') {
                console.log('⚠️  Error adding due_date:', error.message);
            } else {
                console.log('✅ due_date column already exists');
            }
        }

        // Step 3: Clear existing assignment data
        console.log('🗑️  Clearing existing assignment data...');
        await pool.query('DELETE FROM activity_log WHERE activity_type = "assignment_submit"');
        console.log('✅ Existing assignment data cleared');

        // Step 4: Insert meaningful assignment data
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
            [5, 4, 'assignment_submit', 'submitted Neural Networks assignment (on time)', new Date(Date.now() - 24*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],

            // Anjali Patel - The Part-Time Worker
            [6, 2, 'assignment_submit', 'submitted Web Development assignment (late due to work)', new Date(Date.now() - 12*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [6, 2, 'assignment_submit', 'submitted Database project (on time)', new Date(Date.now() - 24*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [6, 2, 'assignment_submit', 'submitted Mobile App assignment (late)', new Date(Date.now() - 8*60*60*1000), new Date(Date.now() - 24*60*60*1000)],

            // Vikram Singh - The International Student
            [7, 1, 'assignment_submit', 'submitted English Communication assignment (late)', new Date(Date.now() - 4*60*60*1000), new Date(Date.now() - 24*60*60*1000)],
            [7, 1, 'assignment_submit', 'submitted Technical Writing assignment (on time)', new Date(Date.now() - 24*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [7, 1, 'assignment_submit', 'submitted Engineering Ethics assignment (late)', new Date(Date.now() - 6*60*60*1000), new Date(Date.now() - 24*60*60*1000)],

            // Meera Iyer - The Research Enthusiast
            [8, 3, 'assignment_submit', 'submitted Research Methodology assignment (very early)', new Date(Date.now() - 5*24*60*60*1000), new Date(Date.now() - 6*24*60*60*1000)],
            [8, 3, 'assignment_submit', 'submitted Scientific Computing project (early)', new Date(Date.now() - 3*24*60*60*1000), new Date(Date.now() - 4*24*60*60*1000)],
            [8, 3, 'assignment_submit', 'submitted Engineering Statistics assignment (early)', new Date(Date.now() - 4*24*60*60*1000), new Date(Date.now() - 5*24*60*60*1000)],
            [8, 3, 'assignment_submit', 'submitted Advanced Thermodynamics research (very early)', new Date(Date.now() - 6*24*60*60*1000), new Date(Date.now() - 7*24*60*60*1000)],

            // Karan Kapoor - The Sports Team Captain
            [9, 4, 'assignment_submit', 'submitted Game Theory assignment (late due to tournament)', new Date(Date.now() - 10*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [9, 4, 'assignment_submit', 'submitted Computer Graphics project (on time)', new Date(Date.now() - 24*60*60*1000), new Date(Date.now() - 2*24*60*60*1000)],
            [9, 4, 'assignment_submit', 'submitted AI Ethics assignment (late due to practice)', new Date(Date.now() - 8*60*60*1000), new Date(Date.now() - 24*60*60*1000)],

            // Sneha Reddy - The Perfect Student
            [10, 2, 'assignment_submit', 'submitted Distributed Systems assignment (very early)', new Date(Date.now() - 5*24*60*60*1000), new Date(Date.now() - 6*24*60*60*1000)],
            [10, 2, 'assignment_submit', 'submitted Cloud Computing project (early)', new Date(Date.now() - 4*24*60*60*1000), new Date(Date.now() - 5*24*60*60*1000)],
            [10, 2, 'assignment_submit', 'submitted Blockchain assignment (very early)', new Date(Date.now() - 6*24*60*60*1000), new Date(Date.now() - 7*24*60*60*1000)],
            [10, 2, 'assignment_submit', 'submitted Cybersecurity research (early)', new Date(Date.now() - 3*24*60*60*1000), new Date(Date.now() - 4*24*60*60*1000)],
            [10, 2, 'assignment_submit', 'submitted IoT Systems assignment (very early)', new Date(Date.now() - 7*24*60*60*1000), new Date(Date.now() - 8*24*60*60*1000)]
        ];

        // Insert all assignment data
        for (const [student_id, building_id, activity_type, description, timestamp, due_date] of assignmentData) {
            await pool.query(
                'INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES (?, ?, ?, ?, ?, ?)',
                [student_id, building_id, activity_type, description, timestamp, due_date]
            );
        }
        console.log('✅ Assignment data inserted successfully');

        // Step 5: Verify the data
        console.log('🔍 Verifying assignment analytics data...');
        const [results] = await pool.query(`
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
        `);

        console.log('\n📊 Assignment Analytics Results:');
        console.log('─'.repeat(50));
        
        results.forEach((student, index) => {
            const status = student.early_rate_percentage >= 70 ? '🟢 Excellent' : 
                          student.early_rate_percentage >= 50 ? '🟡 Good' : '🔴 Needs Help';
            
            console.log(`${index + 1}. ${student.name}`);
            console.log(`   Total: ${student.total_submissions}, Early: ${student.early_submissions}, Rate: ${student.early_rate_percentage}% ${status}`);
        });

        console.log('─'.repeat(50));
        console.log('✅ Database fix completed successfully!');
        console.log('\n🚀 You can now start your backend and test the assignment analytics!');
        console.log('📈 Run: node server.js');
        console.log('🌐 Open: frontend/index.html');
        console.log('📊 Check the Assignment Submission Behavior section');

    } catch (error) {
        console.error('❌ Database fix failed:', error.message);
        console.log('\n🔧 Manual Fix Steps:');
        console.log('1. Make sure MySQL is running on port 3306');
        console.log('2. Check your MySQL credentials in db.js');
        console.log('3. Run: mysql -u root -p campus_nexus');
        console.log('4. Execute: ALTER TABLE activity_log ADD COLUMN due_date DATETIME;');
    } finally {
        await pool.end();
    }
}

// Run the fix
fixDatabase();
