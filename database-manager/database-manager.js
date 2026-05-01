// Campus Nexus Database Manager JavaScript
class DatabaseManager {
    constructor() {
        this.apiBase = 'http://localhost:5000';
        this.currentSection = 'students';
        this.charts = {};
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadStatistics();
        await this.loadStudents();
        this.startRealTimeUpdates();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                this.switchSection(e.target.dataset.section);
            });
        });

        // Tabs
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Search functionality
        document.getElementById('student-search')?.addEventListener('input', (e) => {
            this.filterStudents(e.target.value);
        });

        // Forms
        document.getElementById('add-student-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addStudent(e.target);
        });
    }

    switchSection(section) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
        
        // Remove active class from nav items
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        
        // Show selected section
        document.getElementById(`${section}-section`).style.display = 'block';
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
        
        this.currentSection = section;
        
        // Load section data
        this.loadSectionData(section);
    }

    switchTab(tab) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
        
        // Remove active class from tabs
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        
        // Show selected tab content
        document.getElementById(`${tab}-tab`).style.display = 'block';
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        // Load tab data
        this.loadTabData(tab);
    }

    async loadSectionData(section) {
        switch(section) {
            case 'students':
                await this.loadStudents();
                break;
            case 'buildings':
                await this.loadBuildings();
                break;
            case 'activities':
                await this.loadActivities();
                break;
            case 'analytics':
                await this.loadAnalytics();
                break;
        }
    }

    async loadTabData(tab) {
        switch(tab) {
            case 'overview':
                await this.loadOverviewChart();
                break;
            case 'performance':
                await this.loadPerformanceChart();
                break;
            case 'trends':
                await this.loadTrendsChart();
                break;
        }
    }

    async loadStatistics() {
        try {
            const response = await fetch(`${this.apiBase}/health`);
            const data = await response.json();
            
            if (data.database_metrics) {
                document.getElementById('total-students').textContent = data.database_metrics.totalStudents || 0;
                document.getElementById('total-buildings').textContent = data.database_metrics.totalBuildings || 0;
                document.getElementById('total-activities').textContent = data.database_metrics.totalActivities || 0;
                
                // Calculate average CGPA
                const studentsResponse = await fetch(`${this.apiBase}/students`);
                const students = await studentsResponse.json();
                const avgCgpa = students.length > 0 
                    ? (students.reduce((sum, s) => sum + parseFloat(s.cgpa || 0), 0) / students.length).toFixed(1)
                    : '0.0';
                document.getElementById('avg-cgpa').textContent = avgCgpa;
            }
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
    }

    async loadStudents() {
        try {
            const response = await fetch(`${this.apiBase}/students`);
            const students = await response.json();
            
            const tbody = document.getElementById('students-tbody');
            tbody.innerHTML = '';
            
            students.forEach(student => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${student.student_id}</td>
                    <td>${student.name}</td>
                    <td>${student.department}</td>
                    <td>${student.semester}</td>
                    <td><span class="badge ${this.getCgpaBadgeClass(student.cgpa)}">${student.cgpa}</span></td>
                    <td>${student.email || 'N/A'}</td>
                    <td>
                        <button class="btn btn-secondary" onclick="dbManager.editStudent('${student.student_id}')">Edit</button>
                        <button class="btn btn-secondary" onclick="dbManager.deleteStudent('${student.student_id}')">Delete</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        } catch (error) {
            console.error('Error loading students:', error);
        }
    }

    async loadBuildings() {
        try {
            const response = await fetch(`${this.apiBase}/buildings`);
            const buildings = await response.json();
            
            const tbody = document.getElementById('buildings-tbody');
            tbody.innerHTML = '';
            
            buildings.forEach(building => {
                const row = document.createElement('tr');
                const occupancyRate = building.occupancy_rate || 0;
                row.innerHTML = `
                    <td>${building.building_id}</td>
                    <td>${building.building_name}</td>
                    <td><span class="badge badge-info">${building.building_type || 'N/A'}</span></td>
                    <td>${building.capacity}</td>
                    <td>${building.department || 'N/A'}</td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <div style="flex: 1; background: #374151; border-radius: 4px; height: 8px; overflow: hidden;">
                                <div style="width: ${occupancyRate}%; height: 100%; background: #00d4aa; transition: width 0.3s ease;"></div>
                            </div>
                            <span>${occupancyRate}%</span>
                        </div>
                    </td>
                    <td>
                        <button class="btn btn-secondary" onclick="dbManager.editBuilding(${building.building_id})">Edit</button>
                        <button class="btn btn-secondary" onclick="dbManager.deleteBuilding(${building.building_id})">Delete</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        } catch (error) {
            console.error('Error loading buildings:', error);
        }
    }

    async loadActivities() {
        try {
            const response = await fetch(`${this.apiBase}/activities?limit=50`);
            const activities = await response.json();
            
            const tbody = document.getElementById('activities-tbody');
            tbody.innerHTML = '';
            
            activities.forEach(activity => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${activity.activity_id}</td>
                    <td>${activity.student_name || 'N/A'}</td>
                    <td>${activity.building_name || 'N/A'}</td>
                    <td><span class="badge ${this.getActivityBadgeClass(activity.activity_type)}">${activity.activity_type}</span></td>
                    <td>${activity.description || 'N/A'}</td>
                    <td>${new Date(activity.timestamp).toLocaleString()}</td>
                    <td>
                        <button class="btn btn-secondary" onclick="dbManager.viewActivity(${activity.activity_id})">View</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        } catch (error) {
            console.error('Error loading activities:', error);
        }
    }

    async loadAnalytics() {
        await this.loadOverviewChart();
    }

    async loadOverviewChart() {
        try {
            const studentsResponse = await fetch(`${this.apiBase}/students`);
            const students = await studentsResponse.json();
            
            // Count students by department
            const deptCounts = students.reduce((acc, student) => {
                acc[student.department] = (acc[student.department] || 0) + 1;
                return acc;
            }, {});
            
            const ctx = document.getElementById('overview-chart');
            if (this.charts.overview) {
                this.charts.overview.destroy();
            }
            
            this.charts.overview = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(deptCounts),
                    datasets: [{
                        data: Object.values(deptCounts),
                        backgroundColor: [
                            '#00d4aa',
                            '#3b82f6',
                            '#f59e0b',
                            '#ef4444',
                            '#8b5cf6'
                        ],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: '#e8eef4' }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error loading overview chart:', error);
        }
    }

    async loadPerformanceChart() {
        try {
            const studentsResponse = await fetch(`${this.apiBase}/students`);
            const students = await studentsResponse.json();
            
            // CGPA distribution
            const cgpaRanges = {
                '9.0-10.0': 0,
                '8.0-8.9': 0,
                '7.0-7.9': 0,
                '6.0-6.9': 0,
                'Below 6.0': 0
            };
            
            students.forEach(student => {
                const cgpa = parseFloat(student.cgpa);
                if (cgpa >= 9.0) cgpaRanges['9.0-10.0']++;
                else if (cgpa >= 8.0) cgpaRanges['8.0-8.9']++;
                else if (cgpa >= 7.0) cgpaRanges['7.0-7.9']++;
                else if (cgpa >= 6.0) cgpaRanges['6.0-6.9']++;
                else cgpaRanges['Below 6.0']++;
            });
            
            const ctx = document.getElementById('performance-chart');
            if (this.charts.performance) {
                this.charts.performance.destroy();
            }
            
            this.charts.performance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: Object.keys(cgpaRanges),
                    datasets: [{
                        label: 'Number of Students',
                        data: Object.values(cgpaRanges),
                        backgroundColor: '#00d4aa',
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: '#9ca3af' },
                            grid: { color: '#374151' }
                        },
                        x: {
                            ticks: { color: '#9ca3af' },
                            grid: { display: false }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error loading performance chart:', error);
        }
    }

    async loadTrendsChart() {
        try {
            const activitiesResponse = await fetch(`${this.apiBase}/activities?limit=100`);
            const activities = await activitiesResponse.json();
            
            // Activity trends by hour
            const hourlyData = {};
            for (let i = 0; i < 24; i++) {
                hourlyData[i] = 0;
            }
            
            activities.forEach(activity => {
                const hour = new Date(activity.timestamp).getHours();
                hourlyData[hour]++;
            });
            
            const ctx = document.getElementById('trends-chart');
            if (this.charts.trends) {
                this.charts.trends.destroy();
            }
            
            this.charts.trends = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: Object.keys(hourlyData).map(h => `${h}:00`),
                    datasets: [{
                        label: 'Activities',
                        data: Object.values(hourlyData),
                        borderColor: '#00d4aa',
                        backgroundColor: 'rgba(0, 212, 170, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: '#9ca3af' },
                            grid: { color: '#374151' }
                        },
                        x: {
                            ticks: { color: '#9ca3af' },
                            grid: { display: false }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error loading trends chart:', error);
        }
    }

    getCgpaBadgeClass(cgpa) {
        const cgpaValue = parseFloat(cgpa);
        if (cgpaValue >= 8.5) return 'badge-success';
        if (cgpaValue >= 7.0) return 'badge-info';
        if (cgpaValue >= 6.0) return 'badge-warning';
        return 'badge-error';
    }

    getActivityBadgeClass(activityType) {
        const badgeMap = {
            'assignment_submit': 'badge-success',
            'class_attendance': 'badge-info',
            'lab_usage': 'badge-warning',
            'library_visit': 'badge-info',
            'cafeteria_visit': 'badge-warning',
            'sports_activity': 'badge-success'
        };
        return badgeMap[activityType] || 'badge-info';
    }

    filterStudents(searchTerm) {
        const rows = document.querySelectorAll('#students-tbody tr');
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm.toLowerCase()) ? '' : 'none';
        });
    }

    async addStudent(form) {
        const formData = new FormData(form);
        const studentData = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`${this.apiBase}/students`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
            
            if (response.ok) {
                this.closeModal('add-student-modal');
                this.loadStudents();
                this.loadStatistics();
                this.showNotification('Student added successfully', 'success');
            } else {
                this.showNotification('Error adding student', 'error');
            }
        } catch (error) {
            console.error('Error adding student:', error);
            this.showNotification('Error adding student', 'error');
        }
    }

    editStudent(studentId) {
        // Implementation for editing student
        console.log('Edit student:', studentId);
    }

    deleteStudent(studentId) {
        if (confirm('Are you sure you want to delete this student?')) {
            // Implementation for deleting student
            console.log('Delete student:', studentId);
        }
    }

    editBuilding(buildingId) {
        // Implementation for editing building
        console.log('Edit building:', buildingId);
    }

    deleteBuilding(buildingId) {
        if (confirm('Are you sure you want to delete this building?')) {
            // Implementation for deleting building
            console.log('Delete building:', buildingId);
        }
    }

    viewActivity(activityId) {
        // Implementation for viewing activity details
        console.log('View activity:', activityId);
    }

    openAddStudentModal() {
        document.getElementById('add-student-modal').style.display = 'block';
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    showNotification(message, type = 'info') {
        // Simple notification implementation
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            border-radius: 0.5rem;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    async refreshStudents() {
        await this.loadStudents();
        this.showNotification('Students refreshed', 'success');
    }

    async refreshBuildings() {
        await this.loadBuildings();
        this.showNotification('Buildings refreshed', 'success');
    }

    async refreshActivities() {
        await this.loadActivities();
        this.showNotification('Activities refreshed', 'success');
    }

    startRealTimeUpdates() {
        // Update statistics every 30 seconds
        setInterval(() => {
            this.loadStatistics();
        }, 30000);
        
        // Update current section data every 15 seconds
        setInterval(() => {
            this.loadSectionData(this.currentSection);
        }, 15000);
    }
}

// Initialize the database manager
const dbManager = new DatabaseManager();

// Global functions for HTML onclick handlers
window.openAddStudentModal = () => dbManager.openAddStudentModal();
window.closeModal = (modalId) => dbManager.closeModal(modalId);
window.refreshStudents = () => dbManager.refreshStudents();
window.refreshBuildings = () => dbManager.refreshBuildings();
window.refreshActivities = () => dbManager.refreshActivities();
