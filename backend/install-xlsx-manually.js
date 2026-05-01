const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Installing xlsx library manually...');

// Install xlsx using npm
const installProcess = exec('npm install xlsx --save', { 
    cwd: __dirname,
    stdio: 'inherit'
});

installProcess.on('close', (code) => {
    if (code === 0) {
        console.log('✅ xlsx library installed successfully!');
        
        // Check if node_modules exists
        const nodeModulesPath = path.join(__dirname, 'node_modules', 'xlsx');
        if (fs.existsSync(nodeModulesPath)) {
            console.log('✅ xlsx module found in node_modules');
            
            // Start the server automatically
            console.log('🚀 Starting Excel-powered server...');
            const serverProcess = exec('node server-excel.js', { 
                cwd: __dirname,
                stdio: 'inherit'
            });
            
            serverProcess.on('close', (serverCode) => {
                console.log(`Server process exited with code: ${serverCode}`);
            });
            
        } else {
            console.log('❌ xlsx module not found after installation');
            console.log('📁 Node modules path:', path.join(__dirname, 'node_modules'));
            console.log('🔍 Please check if installation completed successfully');
        }
    } else {
        console.log('❌ npm install failed with code:', code);
        console.log('🔧 Please try running: npm install xlsx --save manually');
    }
});

installProcess.on('error', (error) => {
    console.error('❌ Installation error:', error.message);
});
