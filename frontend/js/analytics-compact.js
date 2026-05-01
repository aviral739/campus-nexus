/**
 * analytics-compact.js — Campus Nexus (Compact Version)
 * Assignment submission analytics with fixed height issues
 */

class AssignmentAnalyticsCompact {
  constructor() {
    this.analyticsData = [];
    this.container = null;
    this.init();
  }

  async init() {
    console.log('[Analytics] Initializing compact assignment analytics...');
    
    // Find or create container with fixed height
    this.container = this.createCompactSection();
    
    // Load data
    await this.loadAnalyticsData();
    
    // Create compact analytics display
    this.createCompactDisplay();
    
    // Start real-time updates
    this.startRealTimeUpdates();
    
    console.log('[Analytics] Compact assignment analytics initialized');
  }

  createCompactSection() {
    // Remove existing analytics section if any
    const existing = document.querySelector('.analytics-section');
    if (existing) {
      existing.remove();
    }

    // Create compact analytics section with fixed height
    const section = document.createElement('section');
    section.className = 'analytics-section panel';
    section.innerHTML = `
      <style>
        .analytics-section {
          margin: 1rem 0;
          max-height: 400px !important;
          overflow: hidden !important;
          position: relative;
        }
        .analytics-compact {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          height: 350px;
        }
        .analytics-summary-compact {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          height: 120px;
        }
        .summary-card-compact {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 0.75rem;
          text-align: center;
        }
        .summary-value-compact {
          font-size: 1.25rem;
          font-weight: 700;
          color: #00ff88;
          margin-bottom: 0.25rem;
        }
        .summary-label-compact {
          font-size: 0.7rem;
          color: rgba(255, 255, 255, 0.7);
          text-transform: uppercase;
        }
        .analytics-table-compact {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 0.75rem;
          height: 220px;
          overflow-y: auto;
        }
        .analytics-table-compact table {
          width: 100%;
          font-size: 0.75rem;
          border-collapse: collapse;
        }
        .analytics-table-compact th,
        .analytics-table-compact td {
          padding: 0.25rem;
          text-align: left;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .analytics-table-compact th {
          background: rgba(0, 0, 0, 0.2);
          color: #00ff88;
          font-weight: 600;
          position: sticky;
          top: 0;
        }
        .rate-badge-compact {
          padding: 0.125rem 0.375rem;
          border-radius: 8px;
          font-size: 0.65rem;
          font-weight: 600;
        }
        .rate-badge-compact.excellent {
          background: rgba(0, 255, 0, 0.2);
          color: #00ff88;
        }
        .rate-badge-compact.good {
          background: rgba(255, 193, 7, 0.2);
          color: #ffc107;
        }
        .rate-badge-compact.needs-improvement {
          background: rgba(255, 0, 0, 0.2);
          color: #ff4444;
        }
      </style>
      <div class="panel-header">
        <h2 class="panel-title">📊 Assignment Analytics (Compact)</h2>
        <span class="panel-badge">Live</span>
      </div>
      <div class="analytics-compact">
        <div class="analytics-summary-compact" id="analytics-summary-compact">
          <div class="loading">Loading...</div>
        </div>
        <div class="analytics-table-compact" id="analytics-table-compact">
          <div class="loading">Loading...</div>
        </div>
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

  createCompactDisplay() {
    if (!this.container) return;

    if (this.analyticsData.length === 0) {
      document.getElementById('analytics-summary-compact').innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">
          <div style="font-size: 2rem;">📝</div>
          <div>No assignment data available</div>
        </div>
      `;
      
      document.getElementById('analytics-table-compact').innerHTML = `
        <div style="text-align: center; padding: 2rem; color: #666;">
          <div>No assignment submissions found</div>
        </div>
      `;
      return;
    }

    // Create compact summary
    this.createCompactSummary();
    
    // Create compact table
    this.createCompactTable();
  }

  createCompactSummary() {
    const totalStudents = this.analyticsData.length;
    const totalSubmissions = this.analyticsData.reduce((sum, s) => sum + (s.total_submissions || 0), 0);
    const totalEarly = this.analyticsData.reduce((sum, s) => sum + (s.early_submissions || 0), 0);
    const averageEarlyRate = totalSubmissions > 0 ? Math.round((totalEarly / totalSubmissions) * 100) : 0;

    const summaryHTML = `
      <div class="summary-card-compact">
        <div class="summary-value-compact">${totalStudents}</div>
        <div class="summary-label-compact">Students</div>
      </div>
      <div class="summary-card-compact">
        <div class="summary-value-compact">${totalSubmissions}</div>
        <div class="summary-label-compact">Total</div>
      </div>
      <div class="summary-card-compact">
        <div class="summary-value-compact">${totalEarly}</div>
        <div class="summary-label-compact">Early</div>
      </div>
      <div class="summary-card-compact">
        <div class="summary-value-compact">${averageEarlyRate}%</div>
        <div class="summary-label-compact">Early Rate</div>
      </div>
    `;

    document.getElementById('analytics-summary-compact').innerHTML = summaryHTML;
  }

  createCompactTable() {
    // Sort by early rate (highest first) and take top 8
    const sortedData = this.analyticsData
      .map(student => {
        const earlyRate = student.total_submissions > 0 
          ? Math.round((student.early_submissions / student.total_submissions) * 100)
          : 0;
        return { ...student, earlyRate };
      })
      .sort((a, b) => b.earlyRate - a.earlyRate)
      .slice(0, 8);

    const tableRows = sortedData.map(student => {
      const performanceClass = student.earlyRate >= 70 ? 'excellent' : student.earlyRate >= 50 ? 'good' : 'needs-improvement';
      const performanceIcon = student.earlyRate >= 70 ? '🟢' : student.earlyRate >= 50 ? '🟡' : '🔴';
      
      return `
        <tr>
          <td style="font-weight: 600;">${student.name}</td>
          <td>${student.total_submissions}</td>
          <td>${student.early_submissions}</td>
          <td>
            <span class="rate-badge-compact ${performanceClass}">
              ${performanceIcon} ${student.earlyRate}%
            </span>
          </td>
        </tr>
      `;
    }).join('');

    const tableHTML = `
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Total</th>
            <th>Early</th>
            <th>Rate</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;

    document.getElementById('analytics-table-compact').innerHTML = tableHTML;
  }

  startRealTimeUpdates() {
    // Update analytics every 30 seconds
    setInterval(async () => {
      await this.loadAnalyticsData();
      this.createCompactDisplay();
    }, 30000);
  }
}

// Initialize compact analytics when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Wait a bit for API to be ready
  setTimeout(() => {
    window.assignmentAnalyticsCompact = new AssignmentAnalyticsCompact();
  }, 2000);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AssignmentAnalyticsCompact;
}
