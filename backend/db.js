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

async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('MySQL connected successfully to campus_nexus');
        connection.release();
    } catch (error) {
        console.error('MySQL connection failed:', error.message);
        console.log('MySQL server may not be running on port 3306');
    }
}

// Test connection immediately
testConnection();

module.exports = pool;
