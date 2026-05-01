const pool = require('../db');

function startSimulator() {
    const activityTypes = [
        'Entered Building',
        'Studying',
        'Lab Session',
        'Cafeteria Visit',
        'Assignment Submission'
    ];

    console.log('Starting campus activity simulator...');

    // Function to generate a single activity and schedule the next one
    async function generateActivity() {
        try {
            // Get random student and building
            const [students] = await pool.query('SELECT * FROM students ORDER BY RAND() LIMIT 1');
            const [buildings] = await pool.query('SELECT * FROM buildings ORDER BY RAND() LIMIT 1');

            if (students.length === 0 || buildings.length === 0) {
                console.log('No students or buildings found in database');
                scheduleNextActivity();
                return;
            }

            const student = students[0];
            const building = buildings[0];
            const activityType = activityTypes[Math.floor(Math.random() * activityTypes.length)];

            // Create description
            const description = `${student.name} ${getActivityDescription(activityType, building.building_name)}`;

            // Insert into activity_log
            await pool.query(
                'INSERT INTO activity_log (student_id, building_id, activity_type, description) VALUES (?, ?, ?, ?)',
                [student.student_id, building.building_id, activityType, description]
            );

            // Update student_location
            await pool.query(
                'INSERT INTO student_location (student_id, building_id) VALUES (?, ?)',
                [student.student_id, building.building_id]
            );

            // Log with improved format
            const currentTime = new Date().toTimeString().split(' ')[0];
            console.log('[Campus Activity]');
            console.log(`Student: ${student.name}`);
            console.log(`Building: ${building.building_name}`);
            console.log(`Action: ${activityType}`);
            console.log(`Time: ${currentTime}`);
            console.log('---');

        } catch (error) {
            console.error('Error generating activity:', error);
        }

        // Schedule next activity
        scheduleNextActivity();
    }

    // Function to schedule the next activity with random delay
    function scheduleNextActivity() {
        const delay = Math.floor(Math.random() * 10000) + 10000; // 10-20 seconds
        setTimeout(generateActivity, delay);
    }

    // Start the first activity
    scheduleNextActivity();
}

// Get activity description based on type
function getActivityDescription(activityType, buildingName) {
    switch (activityType) {
        case 'Entered Building':
            return `entered ${buildingName}`;
        case 'Studying':
            return `started studying at ${buildingName}`;
        case 'Lab Session':
            return `started Lab session at ${buildingName}`;
        case 'Cafeteria Visit':
            return `visited ${buildingName}`;
        case 'Assignment Submission':
            return `submitted assignment at ${buildingName}`;
        default:
            return `is at ${buildingName}`;
    }
}

module.exports = startSimulator;
