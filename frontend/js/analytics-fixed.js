/**
 * analytics-fixed.js — Campus Nexus
 * Fixed Assignment Submission Behavior Analytics Module
 * Simplified and working version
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
  let lastData = [];

  /* ── Initialize analytics module ─────────────────────────────────── */
  function init() {
    console.log('🔧 Initializing Assignment Analytics...');
    _createAnalyticsSection();
    _loadData();
    _startRealTimeUpdates();
  }

  /* ── Create analytics section in dashboard ─────────────────────── */
  function _createAnalyticsSection() {
    const dashboard = document.querySelector('.dashboard');
    if (!dashboard) return;

    // Create analytics section
    const analyticsSection = document.createElement('section');
    analyticsSection.className = 'analytics-section';
    analyticsSection.innerHTML = `
      <div class="panel analytics-panel">
        <div class="panel-header">
          <h2 class="panel-title">Assignment Submission Behavior</h2>
          <div class="panel-badge">Analytics</div>
        </div>
        <div class="analytics-content">
          <div class="student-cards" id="student-cards">
            <!-- Student cards will be inserted here -->
          </div>
          <div class="chart-container">
            <canvas id="assignment-chart"></canvas>
          </div>
        </div>
      </div>
    `;

    // Add to dashboard
    dashboard.appendChild(analyticsSection);
    console.log('✅ Analytics section created');
  }

  /* ── Load assignment behavior data ───────────────────────────────── */
  async function _loadData() {
    try {
      console.log('📊 Loading assignment analytics data...');
      const data = await API.getAssignmentBehavior();
      if (data && data.length > 0) {
        console.log(`✅ Data loaded: ${data.length} students`);
        _updateAnalytics(data);
      } else {
        console.log('⚠️ No assignment data available');
        _showEmptyState();
      }
    } catch (error) {
      console.error('❌ Failed to load assignment analytics:', error);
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
  console.log('🚀 Analytics module loaded, initializing...');
  AssignmentAnalytics.init();
});
