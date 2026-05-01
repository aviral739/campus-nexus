const { ipcRenderer } = require('electron');

// Global variables
let currentSection = 'dashboard';
let dashboardChart = null;
let analyticsChart = null;

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadDashboardData();
    
    // Auto-refresh every 10 seconds
    setInterval(() => {
        refreshCurrentSection();
    }, 10000);
});

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            switchSection(e.target.dataset.section);
        });
    });

    // Forms
    document.getElementById('add-student-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        addStudent(e.target);
    });

    document.getElementById('add-activity-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        addActivity(e.target);
    });

    // IPC listeners
    ipcRenderer.on('refresh-data', () => {
        refreshCurrentSection();
    });

    ipcRenderer.on('show-section', (event, section) => {
        switchSection(section);
    });

    ipcRenderer.on('database-cleared', () => {
        showNotification('Database cleared successfully', 'success');
    });

    ipcRenderer.on('data-exported', (event, filePath) => {
        showNotification(`Data exported to ${filePath}`, 'success');
    });
}

// Switch section
function switchSection(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    // Remove active class from nav items
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
    // Show selected section
    document.getElementById(section).classList.add('active');
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    currentSection = section;
    
    // Load section data
    switch(section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'students':
            loadStudents();
            break;
        case 'buildings':
            loadBuildings();
            break;
        case 'activities':
            loadActivities();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const analytics = await ipcRenderer.invoke('get-analytics');
        
        // Update stats
        document.getElementById('total-students').textContent = analytics.total_students || 0;
        document.getElementById('total-buildings').textContent = analytics.total_buildings || 0;
        document.getElementById('total-activities').textContent = analytics.total_activities || 0;
        document.getElementById('avg-cgpa').textContent = (analytics.avg_cgpa || 0).toFixed(1);
        
        // Create dashboard chart
        createDashboardChart(analytics);
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Create dashboard chart
function createDashboardChart(analytics) {
    const ctx = document.getElementById('dashboard-chart');
    if (!ctx) return;

    if (dashboardChart) {
        dashboardChart.destroy();
    }

    const departmentData = analytics.department_stats || [];
    const activityData = analytics.activity_stats || [];

    dashboardChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: departmentData.map(d => d.department),
            datasets: [
                {
                    label: 'Students by Department',
                    data: departmentData.map(d => d.count),
                    backgroundColor: 'rgba(0, 255, 136, 0.6)',
                    borderColor: 'rgba(0, 255, 136, 1)',
                    borderWidth: 2,
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: 'rgba(255, 255, 255, 0.8)'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Load students
async function loadStudents() {
    try {
        const students = await ipcRenderer.invoke('get-students');
        const tbody = document.getElementById('students-tbody');
        
        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.student_id}</td>
                <td>${student.name}</td>
                <td>${student.department}</td>
                <td>${student.semester}</td>
                <td><span class="badge ${getCgpaBadgeClass(student.cgpa)}">${student.cgpa}</span></td>
                <td>${student.email || 'N/A'}</td>
                <td>${student.phone || 'N/A'}</td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading students:', error);
        document.getElementById('students-tbody').innerHTML = `
            <tr>
                <td colspan="7" class="loading">Error loading students</td>
            </tr>
        `;
    }
}

// Load buildings
async function loadBuildings() {
    try {
        const buildings = await ipcRenderer.invoke('get-buildings');
        const tbody = document.getElementById('buildings-tbody');
        
        tbody.innerHTML = buildings.map(building => `
            <tr>
                <td>${building.building_id}</td>
                <td>${building.building_name}</td>
                <td><span class="badge badge-info">${building.building_type}</span></td>
                <td>${building.capacity}</td>
                <td>${building.department}</td>
                <td>${building.floor_count}</td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading buildings:', error);
        document.getElementById('buildings-tbody').innerHTML = `
            <tr>
                <td colspan="6" class="loading">Error loading buildings</td>
            </tr>
        `;
    }
}

// Load activities
async function loadActivities() {
    try {
        const activities = await ipcRenderer.invoke('get-activities');
        const tbody = document.getElementById('activities-tbody');
        
        tbody.innerHTML = activities.map(activity => `
            <tr>
                <td>${activity.activity_id}</td>
                <td>${activity.student_name || 'N/A'}</td>
                <td>${activity.building_name || 'N/A'}</td>
                <td><span class="badge ${getActivityBadgeClass(activity.activity_type)}">${activity.activity_type}</span></td>
                <td>${activity.description || 'N/A'}</td>
                <td>${new Date(activity.timestamp).toLocaleString()}</td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading activities:', error);
        document.getElementById('activities-tbody').innerHTML = `
            <tr>
                <td colspan="6" class="loading">Error loading activities</td>
            </tr>
        `;
    }
}

// Load analytics
async function loadAnalytics() {
    try {
        const analytics = await ipcRenderer.invoke('get-analytics');
        createAnalyticsChart(analytics);
        
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// Create analytics chart
function createAnalyticsChart(analytics) {
    const ctx = document.getElementById('analytics-chart');
    if (!ctx) return;

    if (analyticsChart) {
        analyticsChart.destroy();
    }

    const activityData = analytics.activity_stats || [];

    analyticsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: activityData.map(a => a.activity_type),
            datasets: [{
                data: activityData.map(a => a.count),
                backgroundColor: [
                    'rgba(0, 255, 136, 0.6)',
                    'rgba(255, 193, 7, 0.6)',
                    'rgba(0, 123, 255, 0.6)',
                    'rgba(255, 0, 128, 0.6)',
                    'rgba(128, 0, 255, 0.6)',
                    'rgba(255, 128, 0, 0.6)',
                    'rgba(0, 255, 255, 0.6)',
                    'rgba(255, 255, 0, 0.6)'
                ],
                borderWidth: 2,
                borderColor: 'rgba(255, 255, 255, 0.2)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: 'rgba(255, 255, 255, 0.8)'
                    }
                }
            }
        }
    });
}

// Add student
async function addStudent(form) {
    try {
        const formData = new FormData(form);
        const studentData = Object.fromEntries(formData);
        
        const result = await ipcRenderer.invoke('add-student', studentData);
        
        if (result.success) {
            closeModal('add-student-modal');
            form.reset();
            loadStudents();
            loadDashboardData();
            showNotification('Student added successfully', 'success');
        }
        
    } catch (error) {
        console.error('Error adding student:', error);
        showNotification('Error adding student', 'error');
    }
}

// Add activity
async function addActivity(form) {
    try {
        const formData = new FormData(form);
        const activityData = Object.fromEntries(formData);
        
        // Format timestamp and due_date
        activityData.timestamp = new Date().toISOString();
        if (activityData.due_date) {
            activityData.due_date = new Date(activityData.due_date).toISOString();
        }
        
        const result = await ipcRenderer.invoke('add-activity', activityData);
        
        if (result.success) {
            closeModal('add-activity-modal');
            form.reset();
            loadActivities();
            loadDashboardData();
            showNotification('Activity added successfully', 'success');
        }
        
    } catch (error) {
        console.error('Error adding activity:', error);
        showNotification('Error adding activity', 'error');
    }
}

// Refresh functions
function refreshCurrentSection() {
    switch(currentSection) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'students':
            loadStudents();
            break;
        case 'buildings':
            loadBuildings();
            break;
        case 'activities':
            loadActivities();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

function refreshBuildings() {
    loadBuildings();
    showNotification('Buildings refreshed', 'success');
}

function refreshAnalytics() {
    loadAnalytics();
    showNotification('Analytics refreshed', 'success');
}

// Modal functions
function openAddStudentModal() {
    document.getElementById('add-student-modal').style.display = 'block';
}

function openAddActivityModal() {
    document.getElementById('add-activity-modal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Helper functions
function getCgpaBadgeClass(cgpa) {
    const cgpaValue = parseFloat(cgpa);
    if (cgpaValue >= 8.5) return 'badge-success';
    if (cgpaValue >= 7.0) return 'badge-info';
    if (cgpaValue >= 6.0) return 'badge-warning';
    return '';
}

function getActivityBadgeClass(activityType) {
    const badgeMap = {
        'assignment_submit': 'badge-success',
        'class_attendance': 'badge-info',
        'lab_usage': 'badge-warning',
        'library_visit': 'badge-info',
        'cafeteria_visit': 'badge-warning',
        'sports_activity': 'badge-success',
        'entry': 'badge-info',
        'exit': 'badge-warning'
    };
    return badgeMap[activityType] || 'badge-info';
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    if (type === 'error') {
        notification.style.background = 'rgba(255, 0, 0, 0.9)';
        notification.style.color = 'white';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});
