const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Quick Install xlsx and Start Server');
console.log('=====================================');

// Install xlsx
console.log('📦 Installing xlsx library...');
const installProcess = exec('npm install xlsx --save', { 
    cwd: __dirname,
    stdio: 'inherit'
});

installProcess.on('close', (code) => {
    if (code === 0) {
        console.log('✅ xlsx installed successfully!');
        
        // Check if installed
        const xlsxPath = path.join(__dirname, 'node_modules', 'xlsx');
        if (fs.existsSync(xlsxPath)) {
            console.log('✅ xlsx module found');
            console.log('🚀 Starting Excel-powered server...');
            console.log('');
            
            // Start the Excel server
            const serverProcess = exec('node server-excel.js', { 
                cwd: __dirname,
                stdio: 'inherit'
            });
            
            serverProcess.on('close', (serverCode) => {
                console.log(`\nServer process exited with code: ${serverCode}`);
            });
            
        } else {
            console.log('❌ xlsx module not found after installation');
            console.log('🔄 Starting fallback server instead...');
            exec('node server-excel-fallback.js', { 
                cwd: __dirname,
                stdio: 'inherit'
            });
        }
    } else {
        console.log('❌ npm install failed');
        console.log('🔄 Starting fallback server...');
        exec('node server-excel-fallback.js', { 
            cwd: __dirname,
            stdio: 'inherit'
        });
    }
});

installProcess.on('error', (error) => {
    console.error('❌ Installation error:', error.message);
    console.log('🔄 Starting fallback server...');
    exec('node server-excel-fallback.js', { 
        cwd: __dirname,
        stdio: 'inherit'
    });
});
