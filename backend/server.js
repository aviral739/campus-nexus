const express = require('express');
const cors = require('cors');
const pool = require('./db');
const startSimulator = require('./services/simulator');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/students', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM students');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/buildings', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM buildings');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching buildings:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/activities', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT al.*, s.name as student_name, b.building_name 
            FROM activity_log al 
            LEFT JOIN students s ON al.student_id = s.student_id 
            LEFT JOIN buildings b ON al.building_id = b.building_id 
            ORDER BY al.timestamp DESC LIMIT 50
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching activities:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Assignment Submission Behavior Analytics
app.get('/analytics/assignment_behavior', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                s.student_id,
                s.name,
                COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END) as total_submissions,
                COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_submissions
            FROM students s
            LEFT JOIN activity_log al ON s.student_id = al.student_id AND al.activity_type = 'assignment_submit'
            GROUP BY s.student_id, s.name
            ORDER BY s.name
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching assignment behavior analytics:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log('Campus Nexus server running on port 5000');
    startSimulator();
});
