const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Installing xlsx library...');

exec('npm install xlsx', { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
        console.error('❌ Installation failed:', error);
        return;
    }
    
    console.log('✅ xlsx library installed successfully');
    console.log('📦 Output:', stdout);
    
    // Check if node_modules was created
    const nodeModulesPath = path.join(__dirname, 'node_modules');
    if (fs.existsSync(nodeModulesPath)) {
        console.log('✅ Node modules directory created');
    } else {
        console.log('⚠️ Node modules directory not found');
    }
});
