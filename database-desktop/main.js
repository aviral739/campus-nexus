const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

// Database configuration
const dbPath = path.join(__dirname, '..', 'database', 'campus_nexus.db');

// Create database directory if it doesn't exist
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Global variables
let mainWindow;
let db;

// Initialize database
function initializeDatabase() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err);
                reject(err);
            } else {
                console.log('Database connected successfully');
                createTables().then(resolve).catch(reject);
            }
        });
    });
}

// Create database tables
function createTables() {
    return new Promise((resolve, reject) => {
        const queries = [
            `CREATE TABLE IF NOT EXISTS students (
                student_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                department TEXT NOT NULL,
                semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
                cgpa REAL NOT NULL CHECK (cgpa BETWEEN 0.0 AND 10.0),
                email TEXT UNIQUE,
                phone TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            `CREATE TABLE IF NOT EXISTS buildings (
                building_id INTEGER PRIMARY KEY AUTOINCREMENT,
                building_name TEXT NOT NULL UNIQUE,
                capacity INTEGER NOT NULL CHECK (capacity > 0),
                department TEXT NOT NULL,
                building_type TEXT NOT NULL CHECK (building_type IN ('Academic', 'Administrative', 'Laboratory', 'Library', 'Cafeteria', 'Sports', 'Hostel')),
                floor_count INTEGER DEFAULT 1 CHECK (floor_count > 0),
                location_x REAL,
                location_y REAL
            )`,
            `CREATE TABLE IF NOT EXISTS activity_log (
                activity_id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL,
                building_id INTEGER NOT NULL,
                activity_type TEXT NOT NULL CHECK (activity_type IN ('entry', 'exit', 'assignment_submit', 'class_attendance', 'lab_usage', 'library_visit', 'cafeteria_visit', 'sports_activity', 'study_session', 'other')),
                description TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                due_date DATETIME,
                FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
                FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE RESTRICT ON UPDATE CASCADE
            )`
        ];

        let completed = 0;
        queries.forEach(query => {
            db.run(query, (err) => {
                if (err) {
                    console.error('Error creating table:', err);
                    reject(err);
                } else {
                    completed++;
                    if (completed === queries.length) {
                        insertSampleData().then(resolve).catch(reject);
                    }
                }
            });
        });
    });
}

// Insert sample data
function insertSampleData() {
    return new Promise((resolve, reject) => {
        // Check if data already exists
        db.get('SELECT COUNT(*) as count FROM students', (err, row) => {
            if (err) {
                reject(err);
                return;
            }

            if (row.count > 0) {
                resolve();
                return;
            }

            // Insert sample data
            const queries = [
                `INSERT INTO buildings (building_name, capacity, department, building_type, floor_count, location_x, location_y) VALUES
                ('Engineering Block', 500, 'Computer Science', 'Academic', 4, 420.00, 80.00),
                ('Library', 300, 'General', 'Library', 3, 140.00, 80.00),
                ('Lab Complex', 200, 'Computer Science', 'Laboratory', 2, 480.00, 220.00),
                ('Cafeteria', 150, 'General', 'Cafeteria', 1, 300.00, 200.00),
                ('Admin Block', 100, 'Administration', 'Administrative', 2, 110.00, 220.00)`,
                
                `INSERT INTO students (student_id, name, department, semester, cgpa, email, phone) VALUES
                ('CS2024001', 'Rahul Sharma', 'Computer Science', 3, 8.5, 'rahul.sharma@campus.edu', '9876543210'),
                ('CS2024002', 'Priya Nair', 'Computer Science', 3, 7.8, 'priya.nair@campus.edu', '9876543211'),
                ('CS2024003', 'Arjun Mehta', 'Computer Science', 3, 6.9, 'arjun.mehta@campus.edu', '9876543212'),
                ('CS2024004', 'Neha Kapoor', 'Computer Science', 3, 9.2, 'neha.kapoor@campus.edu', '9876543213'),
                ('CS2024005', 'Kabir Verma', 'Computer Science', 3, 7.5, 'kabir.verma@campus.edu', '9876543214')`,
                
                `INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
                ('CS2024001', 1, 'assignment_submit', 'submitted Data Structures assignment', datetime('now', '-1 day'), datetime('now', '-2 days')),
                ('CS2024002', 2, 'library_visit', 'studied in library', datetime('now', '-2 hours'), NULL),
                ('CS2024003', 3, 'lab_usage', 'worked on programming lab', datetime('now', '-3 hours'), NULL),
                ('CS2024004', 1, 'assignment_submit', 'submitted Algorithms assignment', datetime('now', '-6 hours'), datetime('now', '-1 day')),
                ('CS2024005', 4, 'cafeteria_visit', 'had lunch', datetime('now', '-1 hour'), NULL)`
            ];

            let completed = 0;
            queries.forEach(query => {
                db.run(query, (err) => {
                    if (err) {
                        console.error('Error inserting data:', err);
                    } else {
                        completed++;
                        if (completed === queries.length) {
                            console.log('Sample data inserted successfully');
                            resolve();
                        }
                    }
                });
            });
        });
    });
}

// Create main window
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        icon: path.join(__dirname, 'icon.png'),
        title: 'Campus Nexus Database Manager'
    });

    mainWindow.loadFile('index.html');

    // Create menu
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'Refresh Data',
                    accelerator: 'F5',
                    click: () => {
                        mainWindow.webContents.send('refresh-data');
                    }
                },
                {
                    label: 'Exit',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'View',
            submenu: [
                {
                    label: 'Students',
                    click: () => {
                        mainWindow.webContents.send('show-section', 'students');
                    }
                },
                {
                    label: 'Buildings',
                    click: () => {
                        mainWindow.webContents.send('show-section', 'buildings');
                    }
                },
                {
                    label: 'Activities',
                    click: () => {
                        mainWindow.webContents.send('show-section', 'activities');
                    }
                },
                {
                    label: 'Analytics',
                    click: () => {
                        mainWindow.webContents.send('show-section', 'analytics');
                    }
                }
            ]
        },
        {
            label: 'Tools',
            submenu: [
                {
                    label: 'Clear Database',
                    click: () => {
                        if (confirm('Are you sure you want to clear all data?')) {
                            clearDatabase();
                        }
                    }
                },
                {
                    label: 'Export Data',
                    click: () => {
                        exportData();
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// IPC handlers
ipcMain.handle('get-students', async () => {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM students ORDER BY name', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

ipcMain.handle('get-buildings', async () => {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM buildings ORDER BY building_name', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

ipcMain.handle('get-activities', async () => {
    return new Promise((resolve, reject) => {
        db.all(`
            SELECT al.*, s.name as student_name, b.building_name 
            FROM activity_log al
            LEFT JOIN students s ON al.student_id = s.student_id
            LEFT JOIN buildings b ON al.building_id = b.building_id
            ORDER BY al.timestamp DESC
            LIMIT 100
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

ipcMain.handle('get-analytics', async () => {
    return new Promise((resolve, reject) => {
        const queries = [
            'SELECT COUNT(*) as total_students FROM students',
            'SELECT COUNT(*) as total_buildings FROM buildings',
            'SELECT COUNT(*) as total_activities FROM activity_log',
            'SELECT COUNT(*) as assignment_submissions FROM activity_log WHERE activity_type = "assignment_submit"',
            'SELECT AVG(cgpa) as avg_cgpa FROM students',
            'SELECT department, COUNT(*) as count FROM students GROUP BY department',
            'SELECT activity_type, COUNT(*) as count FROM activity_log GROUP BY activity_type'
        ];

        let results = {};
        let completed = 0;

        queries.forEach((query, index) => {
            db.all(query, (err, rows) => {
                if (err) {
                    reject(err);
                    return;
                }

                switch(index) {
                    case 0: results.total_students = rows[0].total_students; break;
                    case 1: results.total_buildings = rows[0].total_buildings; break;
                    case 2: results.total_activities = rows[0].total_activities; break;
                    case 3: results.assignment_submissions = rows[0].assignment_submissions; break;
                    case 4: results.avg_cgpa = rows[0].avg_cgpa; break;
                    case 5: results.department_stats = rows; break;
                    case 6: results.activity_stats = rows; break;
                }

                completed++;
                if (completed === queries.length) {
                    resolve(results);
                }
            });
        });
    });
});

ipcMain.handle('add-student', async (event, student) => {
    return new Promise((resolve, reject) => {
        db.run(`
            INSERT INTO students (student_id, name, department, semester, cgpa, email, phone)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [student.student_id, student.name, student.department, student.semester, student.cgpa, student.email, student.phone], function(err) {
            if (err) reject(err);
            else resolve({ success: true, lastID: this.lastID });
        });
    });
});

ipcMain.handle('add-activity', async (event, activity) => {
    return new Promise((resolve, reject) => {
        db.run(`
            INSERT INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [activity.student_id, activity.building_id, activity.activity_type, activity.description, activity.timestamp, activity.due_date], function(err) {
            if (err) reject(err);
            else resolve({ success: true, lastID: this.lastID });
        });
    });
});

// Clear database
function clearDatabase() {
    const queries = ['DELETE FROM activity_log', 'DELETE FROM students', 'DELETE FROM buildings'];
    
    queries.forEach(query => {
        db.run(query);
    });

    mainWindow.webContents.send('database-cleared');
    mainWindow.webContents.send('refresh-data');
}

// Export data
function exportData() {
    const data = {
        students: [],
        buildings: [],
        activities: []
    };

    db.all('SELECT * FROM students', (err, rows) => {
        if (!err) data.students = rows;
        
        db.all('SELECT * FROM buildings', (err, rows) => {
            if (!err) data.buildings = rows;
            
            db.all('SELECT * FROM activity_log', (err, rows) => {
                if (!err) data.activities = rows;
                
                const json = JSON.stringify(data, null, 2);
                const filePath = path.join(__dirname, 'export.json');
                fs.writeFileSync(filePath, json);
                
                mainWindow.webContents.send('data-exported', filePath);
            });
        });
    });
}

// App event handlers
app.whenReady().then(async () => {
    await initializeDatabase();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    if (db) {
        db.close();
    }
});

// Auto-refresh data every 10 seconds
setInterval(() => {
    if (mainWindow) {
        mainWindow.webContents.send('refresh-data');
    }
}, 10000);
