// Manual backend start script
console.log('🚀 Starting Campus Nexus Backend Server...');
console.log('📊 Database: SQLite');
console.log('🔗 Port: 5000');

const http = require('http');
const fs = require('fs');
const path = require('path');

// Check if server-sqlite.js exists
const serverPath = path.join(__dirname, 'server-sqlite.js');
if (!fs.existsSync(serverPath)) {
    console.error('❌ server-sqlite.js not found!');
    console.log('💡 Make sure you are in the backend directory');
    process.exit(1);
}

// Try to start the server
try {
    console.log('🔄 Starting server...');
    require('./server-sqlite.js');
} catch (error) {
    console.error('❌ Error starting server:', error.message);
    console.log('💡 Try installing dependencies: npm install');
    process.exit(1);
}
