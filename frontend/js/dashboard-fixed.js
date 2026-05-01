/**
 * dashboard-fixed.js — Campus Nexus (SQLite Backend)
 * Main dashboard controller that connects to SQLite backend
 */

class DashboardController {
  constructor() {
    this.students = [];
    this.buildings = [];
    this.activities = [];
    this.updateInterval = 15000; // 15 seconds
    this.isUpdating = false;
    this.init();
  }

  async init() {
    console.log('[Dashboard] Initializing with SQLite backend...');
    
    // Test backend connection
    const connected = await API.testConnection();
    if (!connected) {
      this.showError('Backend server not running. Please start the SQLite backend server first.');
      return;
    }

    // Start the dashboard
    await this.loadInitialData();
    this.setupEventListeners();
    this.startRealTimeUpdates();
    this.updateClock();
    
    console.log('[Dashboard] Initialization complete');
  }

  async loadInitialData() {
    try {
      console.log('[Dashboard] Loading initial data...');
      
      const [students, buildings, activities] = await Promise.all([
        API.getStudents(),
        API.getBuildings(),
        API.getActivities()
      ]);

      this.students = students || [];
      this.buildings = buildings || [];
      this.activities = activities || [];

      console.log(`[Dashboard] Loaded: ${this.students.length} students, ${this.buildings.length} buildings, ${this.activities.length} activities`);

      this.updateStatistics();
      this.updateActivityFeed();
      this.updateCharts();
      this.updateLastRefresh();
      
    } catch (error) {
      console.error('[Dashboard] Error loading initial data:', error);
      this.showError('Failed to load data from backend');
    }
  }

  updateStatistics() {
    // Update student count
    const studentCount = this.students.length;
    this.animateValue('val-students', 0, studentCount, 1000);

    // Update building count
    const buildingCount = this.buildings.length;
    this.animateValue('val-buildings', 0, buildingCount, 1000);

    // Update activity count (today's activities)
    const todayActivities = this.activities.filter(activity => {
      const activityDate = new Date(activity.timestamp);
      const today = new Date();
      return activityDate.toDateString() === today.toDateString();
    });
    this.animateValue('val-activities', 0, todayActivities.length, 1000);

    // Update average CGPA
    const avgCgpa = this.students.length > 0 
      ? (this.students.reduce((sum, student) => sum + parseFloat(student.cgpa || 0), 0) / this.students.length).toFixed(2)
      : '0.00';
    this.animateValue('val-cgpa', 0, parseFloat(avgCgpa), 1000, true);
  }

  updateActivityFeed() {
    const feedContainer = document.getElementById('activity-feed');
    if (!feedContainer) return;

    // Get recent activities (last 10)
    const recentActivities = this.activities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10);

    feedContainer.innerHTML = '';

    if (recentActivities.length === 0) {
      feedContainer.innerHTML = '<li class="feed-item">No recent activities</li>';
      return;
    }

    recentActivities.forEach(activity => {
      const feedItem = document.createElement('li');
      feedItem.className = 'feed-item';
      
      const timeAgo = this.getTimeAgo(new Date(activity.timestamp));
      const activityIcon = this.getActivityIcon(activity.activity_type);
      
      feedItem.innerHTML = `
        <div class="feed-icon">${activityIcon}</div>
        <div class="feed-content">
          <div class="feed-title">${activity.student_name || 'Unknown Student'}</div>
          <div class="feed-desc">${activity.description || activity.activity_type}</div>
          <div class="feed-meta">
            <span class="feed-building">${activity.building_name || 'Unknown Location'}</span>
            <span class="feed-time">${timeAgo}</span>
          </div>
        </div>
      `;
      
      feedContainer.appendChild(feedItem);
    });

    // Update feed counter
    const feedCounter = document.getElementById('feed-count');
    if (feedCounter) {
      feedCounter.textContent = `${recentActivities.length} events`;
    }
  }

  updateCharts() {
    // Update department chart
    this.updateDepartmentChart();
    
    // Update building activity chart
    this.updateBuildingChart();
    
    // Update CGPA distribution chart
    this.updateCgpaChart();
  }

  updateDepartmentChart() {
    const ctx = document.getElementById('chart-dept');
    if (!ctx || this.students.length === 0) return;

    const deptCounts = this.students.reduce((acc, student) => {
      const dept = student.department || 'Unknown';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});

    const data = {
      labels: Object.keys(deptCounts),
      datasets: [{
        label: 'Students',
        data: Object.values(deptCounts),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderWidth: 2
      }]
    };

    if (window.deptChart) {
      window.deptChart.destroy();
    }

    window.deptChart = new Chart(ctx, {
      type: 'bar',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }

  updateBuildingChart() {
    const ctx = document.getElementById('chart-building');
    if (!ctx || this.activities.length === 0) return;

    const buildingCounts = this.activities.reduce((acc, activity) => {
      const building = activity.building_name || 'Unknown';
      acc[building] = (acc[building] || 0) + 1;
      return acc;
    }, {});

    const data = {
      labels: Object.keys(buildingCounts),
      datasets: [{
        label: 'Activities',
        data: Object.values(buildingCounts),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2
      }]
    };

    if (window.buildingChart) {
      window.buildingChart.destroy();
    }

    window.buildingChart = new Chart(ctx, {
      type: 'doughnut',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  updateCgpaChart() {
    const ctx = document.getElementById('chart-cgpa');
    if (!ctx || this.students.length === 0) return;

    const cgpaRanges = {
      '9.0-10.0': 0,
      '8.0-8.9': 0,
      '7.0-7.9': 0,
      '6.0-6.9': 0,
      'Below 6.0': 0
    };

    this.students.forEach(student => {
      const cgpa = parseFloat(student.cgpa || 0);
      if (cgpa >= 9.0) cgpaRanges['9.0-10.0']++;
      else if (cgpa >= 8.0) cgpaRanges['8.0-8.9']++;
      else if (cgpa >= 7.0) cgpaRanges['7.0-7.9']++;
      else if (cgpa >= 6.0) cgpaRanges['6.0-6.9']++;
      else cgpaRanges['Below 6.0']++;
    });

    const data = {
      labels: Object.keys(cgpaRanges),
      datasets: [{
        label: 'Students',
        data: Object.values(cgpaRanges),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4
      }]
    };

    if (window.cgpaChart) {
      window.cgpaChart.destroy();
    }

    window.cgpaChart = new Chart(ctx, {
      type: 'line',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }

  setupEventListeners() {
    // Add any event listeners here
    console.log('[Dashboard] Event listeners setup complete');
  }

  startRealTimeUpdates() {
    console.log('[Dashboard] Starting real-time updates...');
    
    setInterval(async () => {
      if (!this.isUpdating) {
        await this.refreshData();
      }
    }, this.updateInterval);
  }

  async refreshData() {
    if (this.isUpdating) return;
    
    this.isUpdating = true;
    console.log('[Dashboard] Refreshing data...');
    
    try {
      await this.loadInitialData();
      console.log('[Dashboard] Data refreshed successfully');
    } catch (error) {
      console.error('[Dashboard] Error refreshing data:', error);
    } finally {
      this.isUpdating = false;
    }
  }

  updateClock() {
    const updateClock = () => {
      const clockElement = document.getElementById('live-clock');
      if (clockElement) {
        const now = new Date();
        clockElement.textContent = now.toLocaleTimeString('en-IN', { 
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      }
    };

    updateClock();
    setInterval(updateClock, 1000);
  }

  updateLastRefresh() {
    const refreshElement = document.getElementById('last-refresh');
    if (refreshElement) {
      const now = new Date();
      refreshElement.textContent = `Last refresh: ${now.toLocaleTimeString('en-IN', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      })}`;
    }
  }

  animateValue(elementId, start, end, duration, isDecimal = false) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const range = end - start;
    const startTime = performance.now();

    const updateValue = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const current = start + (range * progress);
      element.textContent = isDecimal ? current.toFixed(2) : Math.floor(current);

      if (progress < 1) {
        requestAnimationFrame(updateValue);
      }
    };

    requestAnimationFrame(updateValue);
  }

  getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  }

  getActivityIcon(activityType) {
    const icons = {
      'assignment_submit': '📝',
      'class_attendance': '📚',
      'lab_usage': '🔬',
      'library_visit': '📖',
      'cafeteria_visit': '🍽️',
      'sports_activity': '⚽',
      'entry': '🚪',
      'exit': '🚶',
      'study_session': '💡'
    };
    return icons[activityType] || '📍';
  }

  showError(message) {
    console.error('[Dashboard] Error:', message);
    
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #ff4444;
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      z-index: 10000;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('[Dashboard] DOM ready, initializing...');
  window.dashboard = new DashboardController();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DashboardController;
}
