/**
 * analytics-sqlite.js — Campus Nexus (SQLite Backend)
 * Assignment submission analytics connected to SQLite database
 */

class AssignmentAnalytics {
  constructor() {
    this.analyticsData = [];
    this.container = null;
    this.init();
  }

  async init() {
    console.log('[Analytics] Initializing assignment analytics...');
    
    // Find container
    this.container = document.querySelector('.analytics-section') || this.createAnalyticsSection();
    
    // Load data
    await this.loadAnalyticsData();
    
    // Create analytics display
    this.createAnalyticsDisplay();
    
    // Start real-time updates
    this.startRealTimeUpdates();
    
    console.log('[Analytics] Assignment analytics initialized');
  }

  createAnalyticsSection() {
    const section = document.createElement('section');
    section.className = 'analytics-section panel';
    section.innerHTML = `
      <div class="panel-header">
        <h2 class="panel-title">📊 Assignment Submission Analytics</h2>
        <span class="panel-badge">Live</span>
      </div>
      <div class="analytics-content">
        <div class="loading">Loading assignment analytics...</div>
      </div>
    `;
    
    // Insert after charts row
    const chartsRow = document.querySelector('.charts-row');
    if (chartsRow) {
      chartsRow.parentNode.insertBefore(section, chartsRow.nextSibling);
    }
    
    return section;
  }

  async loadAnalyticsData() {
    try {
      console.log('[Analytics] Loading assignment data from SQLite...');
      
      const data = await API.getAssignmentBehavior();
      this.analyticsData = data || [];
      
      console.log(`[Analytics] Loaded ${this.analyticsData.length} student analytics records`);
      
    } catch (error) {
      console.error('[Analytics] Error loading analytics data:', error);
      this.analyticsData = [];
    }
  }

  createAnalyticsDisplay() {
    if (!this.container) return;

    const content = this.container.querySelector('.analytics-content');
    if (!content) return;

    if (this.analyticsData.length === 0) {
      content.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: #666;">
          <div style="font-size: 3rem; margin-bottom: 1rem;">📝</div>
          <div>No assignment submission data available</div>
          <div style="font-size: 0.9rem; margin-top: 0.5rem;">Assignment submissions will appear here</div>
        </div>
      `;
      return;
    }

    // Create analytics grid
    content.innerHTML = `
      <div class="analytics-grid">
        ${this.createSummaryCards()}
        ${this.createAnalyticsTable()}
        ${this.createAnalyticsChart()}
      </div>
    `;

    // Initialize chart
    this.initializeChart();
  }

  createSummaryCards() {
    const totalStudents = this.analyticsData.length;
    const totalSubmissions = this.analyticsData.reduce((sum, s) => sum + (s.total_submissions || 0), 0);
    const totalEarly = this.analyticsData.reduce((sum, s) => sum + (s.early_submissions || 0), 0);
    const averageEarlyRate = totalSubmissions > 0 ? Math.round((totalEarly / totalSubmissions) * 100) : 0;

    return `
      <div class="analytics-summary">
        <div class="summary-card">
          <div class="summary-value">${totalStudents}</div>
          <div class="summary-label">Students Tracked</div>
        </div>
        <div class="summary-card">
          <div class="summary-value">${totalSubmissions}</div>
          <div class="summary-label">Total Submissions</div>
        </div>
        <div class="summary-card">
          <div class="summary-value">${totalEarly}</div>
          <div class="summary-label">Early Submissions</div>
        </div>
        <div class="summary-card">
          <div class="summary-value">${averageEarlyRate}%</div>
          <div class="summary-label">Early Rate</div>
        </div>
      </div>
    `;
  }

  createAnalyticsTable() {
    const tableRows = this.analyticsData.map(student => {
      const earlyRate = student.total_submissions > 0 
        ? Math.round((student.early_submissions / student.total_submissions) * 100)
        : 0;
      
      const performanceClass = earlyRate >= 70 ? 'excellent' : earlyRate >= 50 ? 'good' : 'needs-improvement';
      const performanceIcon = earlyRate >= 70 ? '🟢' : earlyRate >= 50 ? '🟡' : '🔴';
      
      return `
        <tr class="analytics-row ${performanceClass}">
          <td class="student-name">${student.name}</td>
          <td class="student-id">${student.student_id}</td>
          <td class="department">${student.department || 'N/A'}</td>
          <td class="cgpa">${student.cgpa || 'N/A'}</td>
          <td class="total-submissions">${student.total_submissions}</td>
          <td class="early-submissions">${student.early_submissions}</td>
          <td class="early-rate">
            <span class="rate-badge ${performanceClass}">
              ${performanceIcon} ${earlyRate}%
            </span>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="analytics-table-container">
        <h3>📊 Student Assignment Performance</h3>
        <table class="analytics-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Student ID</th>
              <th>Department</th>
              <th>CGPA</th>
              <th>Total</th>
              <th>Early</th>
              <th>Rate</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    `;
  }

  createAnalyticsChart() {
    return `
      <div class="analytics-chart-container">
        <h3>📈 Assignment Submission Trends</h3>
        <canvas id="assignment-chart" width="400" height="200"></canvas>
      </div>
    `;
  }

  initializeChart() {
    const canvas = document.getElementById('assignment-chart');
    if (!canvas) return;

    // Prepare chart data
    const performanceData = this.analyticsData.map(student => {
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

    // Create chart
    const ctx = canvas.getContext('2d');
    
    if (window.assignmentChart) {
      window.assignmentChart.destroy();
    }

    window.assignmentChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: performanceData.map(d => d.name),
        datasets: [
          {
            label: 'Early Submission Rate (%)',
            data: performanceData.map(d => d.earlyRate),
            backgroundColor: 'rgba(0, 255, 136, 0.6)',
            borderColor: 'rgba(0, 255, 136, 1)',
            borderWidth: 2,
            borderRadius: 6
          },
          {
            label: 'Total Submissions',
            data: performanceData.map(d => d.totalSubmissions),
            backgroundColor: 'rgba(54, 162, 235, 0.6)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 2,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: 'rgba(255, 255, 255, 0.7)' },
            grid: { color: 'rgba(255, 255, 255, 0.1)' }
          },
          x: {
            ticks: { color: 'rgba(255, 255, 255, 0.7)' },
            grid: { display: false }
          }
        },
        plugins: {
          legend: {
            labels: { color: 'rgba(255, 255, 255, 0.9)' }
          }
        }
      }
    });
  }

  startRealTimeUpdates() {
    // Update analytics every 30 seconds
    setInterval(async () => {
      await this.loadAnalyticsData();
      this.createAnalyticsDisplay();
    }, 30000);
  }
}

// Add styles for analytics
const analyticsStyles = `
  <style>
    .analytics-section {
      margin: 2rem 0;
    }
    
    .analytics-grid {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    
    .analytics-summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }
    
    .summary-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
    }
    
    .summary-value {
      font-size: 2rem;
      font-weight: 700;
      color: #00ff88;
      margin-bottom: 0.5rem;
    }
    
    .summary-label {
      font-size: 0.875rem;
      color: rgba(255, 255, 255, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    
    .analytics-table-container {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 1.5rem;
    }
    
    .analytics-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 1rem;
    }
    
    .analytics-table th,
    .analytics-table td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .analytics-table th {
      background: rgba(0, 0, 0, 0.2);
      color: #00ff88;
      font-weight: 600;
    }
    
    .analytics-row.excellent {
      background: rgba(0, 255, 0, 0.05);
    }
    
    .analytics-row.good {
      background: rgba(255, 193, 7, 0.05);
    }
    
    .analytics-row.needs-improvement {
      background: rgba(255, 0, 0, 0.05);
    }
    
    .rate-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    
    .rate-badge.excellent {
      background: rgba(0, 255, 0, 0.2);
      color: #00ff88;
    }
    
    .rate-badge.good {
      background: rgba(255, 193, 7, 0.2);
      color: #ffc107;
    }
    
    .rate-badge.needs-improvement {
      background: rgba(255, 0, 0, 0.2);
      color: #ff4444;
    }
    
    .analytics-chart-container {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 1.5rem;
    }
    
    .analytics-chart-container h3 {
      margin-bottom: 1rem;
      color: rgba(255, 255, 255, 0.9);
    }
  </style>
`;

// Inject styles
document.head.insertAdjacentHTML('beforeend', analyticsStyles);

// Initialize analytics when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Wait a bit for API to be ready
  setTimeout(() => {
    window.assignmentAnalytics = new AssignmentAnalytics();
  }, 2000);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AssignmentAnalytics;
}
