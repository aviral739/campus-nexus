/**
 * analytics.js — Campus Nexus
 * Assignment Submission Behavior Analytics Module
 * Renders animated cards and Chart.js visualization for student assignment patterns
 */

const AssignmentAnalytics = (() => {

  /* ── Design tokens matching dashboard theme ──────────────────── */
  const C = {
    accent:  '#00d4aa',
    blue:    '#3d9dff',
    amber:   '#f4a228',
    pink:    '#e2436d',
    purple:  '#9b6dff',
    text:    '#5a7080',
    border:  '#1e2d3d',
    bg:      '#111820',
    success:  '#00d4aa33',
    warning:  '#f4a22833'
  };

  let assignmentChart = null;
  let studentCards = new Map();
  let lastData = [];

  /* ── Initialize analytics module ─────────────────────────────────── */
  function init() {
    _createAnalyticsSection();
    _loadData();
    _startRealTimeUpdates();
  }

  /* ── Create analytics section in dashboard ─────────────────────── */
  function _createAnalyticsSection() {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    // Find charts row or create it
    let chartsRow = document.querySelector('.charts-row');
    if (!chartsRow) {
      chartsRow = document.createElement('section');
      chartsRow.className = 'charts-row';
      dashboard.appendChild(chartsRow);
    }

    // Create assignment analytics panel
    const analyticsPanel = document.createElement('div');
    analyticsPanel.className = 'panel analytics-panel';
    analyticsPanel.innerHTML = `
      <div class="panel-header">
        <h2 class="panel-title">Assignment Submission Behavior</h2>
        <div class="panel-controls">
          <div class="control-group">
            <label class="control-label">Time Period:</label>
            <select id="time-period" class="control-select">
              <option value="all">All Time</option>
              <option value="30">Last 30 Days</option>
              <option value="14">Last 2 Weeks</option>
              <option value="7">Last Week</option>
            </select>
          </div>
          <div class="control-group">
            <label class="control-label">Sort By:</label>
            <select id="sort-by" class="control-select">
              <option value="name">Student Name</option>
              <option value="total">Total Submissions</option>
              <option value="early">Early Submissions</option>
              <option value="rate">Early Rate</option>
            </select>
          </div>
          <div class="control-group">
            <label class="control-label">View Mode:</label>
            <div class="view-toggle">
              <button class="toggle-btn active" data-view="cards">Cards</button>
              <button class="toggle-btn" data-view="chart">Chart</button>
              <button class="toggle-btn" data-view="both">Both</button>
            </div>
          </div>
          <div class="control-group">
            <button id="export-data" class="export-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 00-2-2H7a2 2 0 00-2 2v4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export CSV
            </button>
          </div>
        </div>
        <div class="panel-badge">Analytics</div>
      </div>
      <div class="analytics-content">
        <div class="analytics-filters">
          <div class="filter-stats">
            <div class="stat-card-mini">
              <div class="mini-value" id="total-students">0</div>
              <div class="mini-label">Total Students</div>
            </div>
            <div class="stat-card-mini">
              <div class="mini-value" id="avg-early-rate">0%</div>
              <div class="mini-label">Early Rate</div>
            </div>
            <div class="stat-card-mini">
              <div class="mini-value" id="total-submissions">0</div>
              <div class="mini-label">Total Submissions</div>
            </div>
          </div>
          <div class="search-box">
            <input type="text" id="student-search" placeholder="Search students..." class="search-input">
            <button id="clear-search" class="clear-btn">✕</button>
          </div>
        </div>
        <div class="analytics-views">
          <div class="student-cards" id="student-cards">
            <!-- Student cards will be inserted here -->
          </div>
          <div class="chart-container" id="chart-container" style="display: none;">
            <canvas id="assignment-chart"></canvas>
          </div>
        </div>
      </div>
    `;

    chartsRow.appendChild(analyticsPanel);
    _setupEventListeners();
  }

  /* ── Load assignment behavior data ───────────────────────────────── */
  async function _loadData() {
    try {
      const data = await API.getAssignmentBehavior();
      if (data && data.length > 0) {
        _updateAnalytics(data);
      } else {
        _showEmptyState();
      }
    } catch (error) {
      console.error('Failed to load assignment analytics:', error);
      _showErrorState();
    }
  }

  /* ── Update analytics with new data ───────────────────────────── */
  function _updateAnalytics(data) {
    lastData = data;
    _renderStudentCards(data);
    _renderChart(data);
  }

  /* ── Render animated student cards ─────────────────────────────── */
  function _renderStudentCards(data) {
    const container = document.getElementById('student-cards');
    if (!container) return;

    // Clear existing cards
    container.innerHTML = '';

    // Create cards for each student
    data.slice(0, 6).forEach((student, index) => {
      const card = _createStudentCard(student);
      container.appendChild(card);

      // Animate in with delay
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 100);
    });
  }

  /* ── Create individual student card ─────────────────────────────── */
  function _createStudentCard(student) {
    const card = document.createElement('div');
    card.className = 'student-card';
    
    const earlyRate = student.total_submissions > 0 
      ? Math.round((student.early_submissions / student.total_submissions) * 100)
      : 0;

    const earlyRateColor = earlyRate >= 70 ? C.accent : earlyRate >= 50 ? C.amber : C.pink;

    card.innerHTML = `
      <div class="student-card-header">
        <div class="student-avatar">${_getInitials(student.name)}</div>
        <div class="student-info">
          <h3 class="student-name">${_escape(student.name)}</h3>
          <div class="student-id">ID: ${student.student_id}</div>
        </div>
      </div>
      <div class="student-metrics">
        <div class="metric">
          <div class="metric-value" data-target="${student.total_submissions}">0</div>
          <div class="metric-label">Total Submissions</div>
        </div>
        <div class="metric">
          <div class="metric-value" data-target="${student.early_submissions}">0</div>
          <div class="metric-label">Early Submissions</div>
        </div>
        <div class="metric">
          <div class="metric-value" style="color: ${earlyRateColor}">${earlyRate}%</div>
          <div class="metric-label">Early Rate</div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: 0%; --progress-color: ${earlyRateColor}"></div>
      </div>
    `;

    // Set initial animation state
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

    // Animate counters
    setTimeout(() => {
      _animateCounters(card);
      _animateProgressBar(card, earlyRate);
    }, 300);

    studentCards.set(student.student_id, card);
    return card;
  }

  /* ── Animate counter values ───────────────────────────────────── */
  function _animateCounters(card) {
    const counters = card.querySelectorAll('.metric-value[data-target]');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'));
      const duration = 1200;
      const start = performance.now();

      const animate = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(target * ease);
        counter.textContent = current;

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    });
  }

  /* ── Animate progress bar ───────────────────────────────────── */
  function _animateProgressBar(card, percentage) {
    const progressBar = card.querySelector('.progress-fill');
    if (progressBar) {
      setTimeout(() => {
        progressBar.style.width = `${percentage}%`;
      }, 400);
    }
  }

  /* ── Render Chart.js bar chart ─────────────────────────────────── */
  function _renderChart(data) {
    const ctx = document.getElementById('assignment-chart');
    if (!ctx) return;

    // Prepare chart data
    const labels = data.slice(0, 8).map(s => s.name);
    const totalData = data.slice(0, 8).map(s => s.total_submissions || 0);
    const earlyData = data.slice(0, 8).map(s => s.early_submissions || 0);

    // Destroy existing chart
    if (assignmentChart) {
      assignmentChart.destroy();
    }

    // Create new chart
    assignmentChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total Submissions',
            data: totalData,
            backgroundColor: C.blue + '33',
            borderColor: C.blue,
            borderWidth: 2,
            borderRadius: 4,
            barThickness: 20
          },
          {
            label: 'Early Submissions',
            data: earlyData,
            backgroundColor: C.accent + '33',
            borderColor: C.accent,
            borderWidth: 2,
            borderRadius: 4,
            barThickness: 20
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 800,
          easing: 'easeOutQuart'
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: C.text,
              font: { family: "'Space Mono', monospace", size: 10 },
              usePointStyle: true,
              padding: 15
            }
          },
          tooltip: {
            backgroundColor: '#161f2a',
            borderColor: C.border,
            borderWidth: 1,
            titleColor: '#e8eef4',
            bodyColor: C.text,
            padding: 10,
            cornerRadius: 6,
            displayColors: true
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(30,45,61,0.8)', drawBorder: false },
            ticks: { 
              color: C.text, 
              font: { family: "'Space Mono', monospace", size: 9 },
              maxRotation: 45,
              minRotation: 45
            }
          },
          y: {
            grid: { color: 'rgba(30,45,61,0.8)', drawBorder: false },
            ticks: { 
              color: C.text, 
              font: { family: "'Space Mono', monospace", size: 9 },
              beginAtZero: true,
              stepSize: 1
            }
          }
        }
      }
    });
  }

  /* ── Show empty state ───────────────────────────────────────────── */
  function _showEmptyState() {
    const container = document.getElementById('student-cards');
    if (container) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📊</div>
          <h3>No Assignment Data</h3>
          <p>No assignment submission data available yet.</p>
        </div>
      `;
    }
  }

  /* ── Show error state ───────────────────────────────────────────── */
  function _showErrorState() {
    const container = document.getElementById('student-cards');
    if (container) {
      container.innerHTML = `
        <div class="error-state">
          <div class="error-icon">⚠️</div>
          <h3>Analytics Unavailable</h3>
          <p>Unable to load assignment behavior data.</p>
        </div>
      `;
    }
  }

  /* ── Start real-time updates ───────────────────────────────────── */
  function _startRealTimeUpdates() {
    setInterval(() => {
      _loadData();
    }, 15000); // Update every 15 seconds
  }

  /* ── Setup event listeners ───────────────────────────────── */
  function _setupEventListeners() {
    // Time period filter
    const timePeriod = document.getElementById('time-period');
    if (timePeriod) {
      timePeriod.addEventListener('change', () => {
        _applyFilters();
      });
    }

    // Sort by selector
    const sortBy = document.getElementById('sort-by');
    if (sortBy) {
      sortBy.addEventListener('change', () => {
        _applyFilters();
      });
    }

    // View mode toggles
    const viewToggles = document.querySelectorAll('.toggle-btn');
    viewToggles.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Remove active class from all buttons
        viewToggles.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        e.target.classList.add('active');
        
        const view = e.target.getAttribute('data-view');
        _switchView(view);
      });
    });

    // Student search
    const searchInput = document.getElementById('student-search');
    const clearSearch = document.getElementById('clear-search');
    
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        _applyFilters();
      });
    }
    
    if (clearSearch) {
      clearSearch.addEventListener('click', () => {
        searchInput.value = '';
        _applyFilters();
      });
    }

    // Export functionality
    const exportBtn = document.getElementById('export-data');
    if (exportBtn) {
      exportBtn.addEventListener('click', _exportData);
    }
  }

  /* ── Apply filters and sorting ───────────────────────────── */
  function _applyFilters() {
    const timePeriod = document.getElementById('time-period').value;
    const sortBy = document.getElementById('sort-by').value;
    const searchTerm = document.getElementById('student-search').value.toLowerCase();
    
    let filteredData = [...lastData];
    
    // Apply time period filter
    if (timePeriod !== 'all') {
      const now = new Date();
      const daysAgo = parseInt(timePeriod);
      const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      filteredData = filteredData.filter(student => {
        const studentDate = lastData.find(s => s.student_id === student.student_id);
        return studentDate && new Date(studentDate.timestamp) >= cutoffDate;
      });
    }
    
    // Apply search filter
    if (searchTerm) {
      filteredData = filteredData.filter(student => 
        student.name.toLowerCase().includes(searchTerm)
      );
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'name':
        filteredData.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'total':
        filteredData.sort((a, b) => b.total_submissions - a.total_submissions);
        break;
      case 'early':
        filteredData.sort((a, b) => b.early_submissions - a.early_submissions);
        break;
      case 'rate':
        const rateA = a.total_submissions > 0 ? (a.early_submissions / a.total_submissions) : 0;
        const rateB = b.total_submissions > 0 ? (b.early_submissions / b.total_submissions) : 0;
        filteredData.sort((a, b) => rateB - rateA);
        break;
    }
    
    _updateAnalytics(filteredData);
  }

  /* ── Switch view mode ───────────────────────────────────── */
  function _switchView(view) {
    const cardsContainer = document.getElementById('student-cards');
    const chartContainer = document.getElementById('chart-container');
    
    switch (view) {
      case 'cards':
        cardsContainer.style.display = 'flex';
        chartContainer.style.display = 'none';
        break;
      case 'chart':
        cardsContainer.style.display = 'none';
        chartContainer.style.display = 'block';
        break;
      case 'both':
        cardsContainer.style.display = 'flex';
        chartContainer.style.display = 'block';
        break;
    }
  }

  /* ── Export data to CSV ─────────────────────────────────── */
  function _exportData() {
    try {
      const data = lastData;
      if (!data || data.length === 0) {
        _showNotification('No data available to export', 'warning');
        return;
      }
      
      // Create CSV content
      const headers = ['Student ID', 'Name', 'Total Submissions', 'Early Submissions', 'Early Rate (%)'];
      const csvContent = [
        headers.join(','),
        ...data.map(student => [
          student.student_id,
          `"${student.name}"`,
          student.total_submissions || 0,
          student.early_submissions || 0,
          student.total_submissions > 0 ? 
            Math.round((student.early_submissions / student.total_submissions) * 100) : 0
        ].join(','))
      ].join('\n');
      
      // Create download link
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `assignment-analytics-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      _showNotification('Data exported successfully', 'success');
    } catch (error) {
      console.error('Export failed:', error);
      _showNotification('Export failed', 'error');
    }
  }

  /* ── Show notification ───────────────────────────────────── */
  function _showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
      existing.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <div class="notification-icon">
          ${type === 'success' ? '✓' : type === 'warning' ? '⚠' : 'ℹ'}
        </div>
        <div class="notification-message">${message}</div>
        <button class="notification-close">✕</button>
      </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
      notification.classList.add('notification-show');
    }, 100);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      notification.classList.remove('notification-show');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
    
    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        notification.classList.remove('notification-show');
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 300);
      });
    }
  }

  /* ── Update filter statistics ───────────────────────────────── */
  function _updateFilterStats(data) {
    const totalStudents = document.getElementById('total-students');
    const avgEarlyRate = document.getElementById('avg-early-rate');
    const totalSubmissions = document.getElementById('total-submissions');
    
    if (totalStudents) {
      totalStudents.textContent = data.length;
    }
    
    if (avgEarlyRate) {
      const avgRate = data.length > 0 ? 
        Math.round(data.reduce((sum, s) => {
          return sum + (s.total_submissions > 0 ? (s.early_submissions / s.total_submissions) * 100 : 0);
        }, 0) / data.length) : 0;
      avgEarlyRate.textContent = `${avgRate}%`;
    }
    
    if (totalSubmissions) {
      const total = data.reduce((sum, s) => sum + (s.total_submissions || 0), 0);
      totalSubmissions.textContent = total;
    }
  }

  /* ── Helper functions ─────────────────────────────────────────── */
  function _getInitials(name) {
    return name
      .split(' ')
      .slice(0, 2)
      .map(w => w[0])
      .join('')
      .toUpperCase();
  }

  function _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── Public interface ───────────────────────────────────────────── */
  return {
    init,
    update: _loadData,
    getData: () => lastData
  };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize immediately without waiting
  AssignmentAnalytics.init();
});
