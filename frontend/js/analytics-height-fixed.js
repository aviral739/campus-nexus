/**
 * analytics-height-fixed.js — Campus Nexus
 * Assignment submission analytics with fixed height issues
 * Maintains the original beautiful design with height constraints
 */

class AssignmentAnalyticsHeightFixed {
  constructor() {
    this.analyticsData = [];
    this.container = null;
    this.chart = null;
    this.init();
  }

  async init() {
    console.log('[Analytics] Initializing height-fixed assignment analytics...');
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupAnalytics());
    } else {
      this.setupAnalytics();
    }
  }

  setupAnalytics() {
    // Create analytics section with fixed height
    this.createAnalyticsSection();
    
    // Load initial data
    this.loadAnalyticsData();
    
    // Start real-time updates
    this.startRealTimeUpdates();
    
    console.log('[Analytics] Height-fixed assignment analytics initialized');
  }

  createAnalyticsSection() {
    // Remove existing analytics section if any
    const existing = document.querySelector('.analytics-section');
    if (existing) {
      existing.remove();
    }

    // Create analytics section with proper height constraints
    const section = document.createElement('section');
    section.className = 'analytics-section panel';
    section.innerHTML = `
      <div class="panel-header">
        <h2 class="panel-title">📊 Assignment Submission Analytics</h2>
        <span class="panel-badge">Live</span>
      </div>
      <div class="panel-content">
        <div class="analytics-grid">
          <div class="analytics-summary" id="analytics-summary">
            <div class="loading">Loading analytics summary...</div>
          </div>
          <div class="analytics-table-container">
            <h3>Student Performance</h3>
            <table class="analytics-table" id="analytics-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Total</th>
                  <th>Early</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody id="analytics-tbody">
                <tr>
                  <td colspan="5" class="loading">Loading student performance data...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="analytics-chart-container">
          <h3>Submission Trends</h3>
          <canvas id="assignment-chart"></canvas>
        </div>
      </div>
    `;
    
    // Add custom styles
    if (!document.querySelector('#analytics-fix-styles')) {
      const style = document.createElement('link');
      style.id = 'analytics-fix-styles';
      style.rel = 'stylesheet';
      style.href = 'css/analytics-fix.css';
      document.head.appendChild(style);
    }
    
    // Insert after charts row
    const chartsRow = document.querySelector('.charts-row');
    if (chartsRow) {
      chartsRow.parentNode.insertBefore(section, chartsRow.nextSibling);
    }
    
    this.container = section;
  }

  async loadAnalyticsData() {
    try {
      console.log('[Analytics] Loading assignment data from SQLite...');
      
      const data = await API.getAssignmentBehavior();
      this.analyticsData = data || [];
      
      console.log(`[Analytics] Loaded ${this.analyticsData.length} student analytics records`);
      
      // Update display
      this.updateAnalyticsDisplay();
      
    } catch (error) {
      console.error('[Analytics] Error loading analytics data:', error);
      this.analyticsData = [];
      this.updateAnalyticsDisplay();
    }
  }

  updateAnalyticsDisplay() {
    if (!this.container) return;

    if (this.analyticsData.length === 0) {
      this.showEmptyState();
      return;
    }

    // Update summary
    this.updateSummary();
    
    // Update table
    this.updateTable();
    
    // Update chart
    this.updateChart();
  }

  showEmptyState() {
    document.getElementById('analytics-summary').innerHTML = `
      <div class="summary-card">
        <div class="summary-value">0</div>
        <div class="summary-label">Students</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">0</div>
        <div class="summary-label">Submissions</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">0</div>
        <div class="summary-label">Early</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">0%</div>
        <div class="summary-label">Early Rate</div>
      </div>
    `;

    document.getElementById('analytics-tbody').innerHTML = `
      <tr>
        <td colspan="5" class="loading">No assignment submission data available</td>
      </tr>
    `;

    // Clear chart
    const canvas = document.getElementById('assignment-chart');
    if (canvas && this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  updateSummary() {
    const totalStudents = this.analyticsData.length;
    const totalSubmissions = this.analyticsData.reduce((sum, s) => sum + (s.total_submissions || 0), 0);
    const totalEarly = this.analyticsData.reduce((sum, s) => sum + (s.early_submissions || 0), 0);
    const averageEarlyRate = totalSubmissions > 0 ? Math.round((totalEarly / totalSubmissions) * 100) : 0;

    const summaryHTML = `
      <div class="summary-card">
        <div class="summary-value">${totalStudents}</div>
        <div class="summary-label">Students</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${totalSubmissions}</div>
        <div class="summary-label">Submissions</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${totalEarly}</div>
        <div class="summary-label">Early</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${averageEarlyRate}%</div>
        <div class="summary-label">Early Rate</div>
      </div>
    `;

    document.getElementById('analytics-summary').innerHTML = summaryHTML;
  }

  updateTable() {
    // Sort by early rate (highest first) and limit to top 10 for height constraints
    const sortedData = this.analyticsData
      .map(student => {
        const earlyRate = student.total_submissions > 0 
          ? Math.round((student.early_submissions / student.total_submissions) * 100)
          : 0;
        return { ...student, earlyRate };
      })
      .sort((a, b) => b.earlyRate - a.earlyRate)
      .slice(0, 10);

    const tableRows = sortedData.map(student => {
      const performanceClass = student.earlyRate >= 70 ? 'excellent' : student.earlyRate >= 50 ? 'good' : 'poor';
      const performanceIcon = student.earlyRate >= 70 ? '🟢' : student.earlyRate >= 50 ? '🟡' : '🔴';
      
      return `
        <tr>
          <td style="font-weight: 600;">${student.name}</td>
          <td>${student.department || 'N/A'}</td>
          <td>${student.total_submissions}</td>
          <td>${student.early_submissions}</td>
          <td>
            <span class="rate-badge ${performanceClass}">
              ${performanceIcon} ${student.earlyRate}%
            </span>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('analytics-tbody').innerHTML = tableRows;
  }

  updateChart() {
    const canvas = document.getElementById('assignment-chart');
    if (!canvas) return;

    // Prepare chart data
    const chartData = this.analyticsData.slice(0, 8).map(student => {
      const earlyRate = student.total_submissions > 0 
        ? Math.round((student.early_submissions / student.total_submissions) * 100)
        : 0;
      return {
        name: student.name,
        earlyRate: earlyRate,
        totalSubmissions: student.total_submissions,
        cgpa: parseFloat(student.cgpa || 0)
      };
    });

    // Destroy existing chart
    if (this.chart) {
      this.chart.destroy();
    }

    // Create new chart
    const ctx = canvas.getContext('2d');
    
    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: chartData.map(d => d.name),
        datasets: [
          {
            label: 'Early Submission Rate (%)',
            data: chartData.map(d => d.earlyRate),
            backgroundColor: 'rgba(0, 212, 170, 0.6)',
            borderColor: 'rgba(0, 212, 170, 1)',
            borderWidth: 2,
            borderRadius: 6
          },
          {
            label: 'Total Submissions',
            data: chartData.map(d => d.totalSubmissions),
            backgroundColor: 'rgba(61, 157, 255, 0.6)',
            borderColor: 'rgba(61, 157, 255, 1)',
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
            position: 'top',
            labels: {
              color: '#e8eef4',
              font: {
                size: 12
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: { 
              color: '#5a7080',
              font: {
                size: 11
              }
            },
            grid: { 
              color: '#1e2d3d',
              drawBorder: false
            }
          },
          x: {
            ticks: { 
              color: '#5a7080',
              font: {
                size: 10
              }
            },
            grid: { 
              display: false
            }
          }
        }
      }
    });
  }

  startRealTimeUpdates() {
    // Update analytics every 30 seconds
    setInterval(async () => {
      await this.loadAnalyticsData();
    }, 30000);
  }
}

// Initialize analytics when API is ready
function initializeAnalytics() {
  if (typeof API !== 'undefined') {
    window.assignmentAnalyticsHeightFixed = new AssignmentAnalyticsHeightFixed();
  } else {
    // Wait for API to be available
    setTimeout(initializeAnalytics, 1000);
  }
}

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAnalytics);
} else {
  initializeAnalytics();
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AssignmentAnalyticsHeightFixed;
}
