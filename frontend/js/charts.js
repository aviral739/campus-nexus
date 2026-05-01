/**
 * charts.js — Campus Nexus
 * Manages three Chart.js charts:
 * 1. Students per Department (horizontal bar)
 * 2. Activity Frequency per Building (doughnut)
 * 3. CGPA Distribution (line / area)
 */

const Charts = (() => {

  /* ── Design tokens mirroring CSS variables ──────────────────── */
  const C = {
    accent:  '#00d4aa',
    blue:    '#3d9dff',
    amber:   '#f4a228',
    pink:    '#e2436d',
    purple:  '#9b6dff',
    text:    '#5a7080',
    border:  '#1e2d3d',
    bg:      'rgba(0,0,0,0)',
  };

  const PALETTE = [C.accent, C.blue, C.amber, C.pink, C.purple, '#4ecdc4', '#f7b731', '#fc5c65'];

  /* Shared Chart.js defaults */
  Chart.defaults.color = C.text;
  Chart.defaults.font.family = "'Space Mono', monospace";
  Chart.defaults.font.size = 10;

  let deptChart     = null;
  let buildingChart = null;
  let cgpaChart     = null;

  /* ── 1. Students per Department ─────────────────────────────── */
  function initDeptChart(students) {
    const ctx = document.getElementById('chart-dept');
    if (!ctx) return;

    const counts = _countByKey(students, 'department');

    deptChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          label: 'Students',
          data: Object.values(counts),
          backgroundColor: PALETTE.map(c => c + '33'),
          borderColor: PALETTE,
          borderWidth: 1.5,
          borderRadius: 4,
          borderSkipped: false,
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: { ..._tooltipStyle() }
        },
        scales: {
          x: { ..._scaleStyle(), beginAtZero: true, ticks: { stepSize: 1, color: C.text } },
          y: { ..._scaleStyle(), ticks: { color: C.text, font: { size: 9 } } }
        }
      }
    });
  }

  function updateDeptChart(students) {
    if (!deptChart) return;
    const counts = _countByKey(students, 'department');
    deptChart.data.labels = Object.keys(counts);
    deptChart.data.datasets[0].data = Object.values(counts);
    deptChart.update('active');
  }

  /* ── 2. Activity Frequency per Building ─────────────────────── */
  function initBuildingChart(activities) {
    const ctx = document.getElementById('chart-building');
    if (!ctx) return;

    const counts = _countByKey(activities, 'building_name');

    buildingChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          data: Object.values(counts),
          backgroundColor: PALETTE.map(c => c + '55'),
          borderColor: PALETTE,
          borderWidth: 1.5,
          hoverOffset: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        animation: { animateRotate: true, duration: 800 },
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: C.text,
              boxWidth: 10,
              padding: 8,
              font: { size: 9 }
            }
          },
          tooltip: { ..._tooltipStyle() }
        }
      }
    });
  }

  function updateBuildingChart(activities) {
    if (!buildingChart) return;
    const counts = _countByKey(activities, 'building_name');
    buildingChart.data.labels = Object.keys(counts);
    buildingChart.data.datasets[0].data = Object.values(counts);
    buildingChart.update('active');
  }

  /* ── 3. CGPA Distribution ───────────────────────────────────── */
  function initCgpaChart(students) {
    const ctx = document.getElementById('chart-cgpa');
    if (!ctx) return;

    const { labels, data } = _cgpaBuckets(students);

    cgpaChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Students',
          data,
          borderColor: C.accent,
          borderWidth: 2,
          pointBackgroundColor: C.accent,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          backgroundColor: (ctx) => {
            const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 180);
            gradient.addColorStop(0,   'rgba(0,212,170,0.3)');
            gradient.addColorStop(1,   'rgba(0,212,170,0)');
            return gradient;
          },
          tension: 0.4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800 },
        plugins: {
          legend: { display: false },
          tooltip: { ..._tooltipStyle() }
        },
        scales: {
          x: { ..._scaleStyle(), ticks: { color: C.text } },
          y: { ..._scaleStyle(), beginAtZero: true, ticks: { stepSize: 1, color: C.text } }
        }
      }
    });
  }

  function updateCgpaChart(students) {
    if (!cgpaChart) return;
    const { labels, data } = _cgpaBuckets(students);
    cgpaChart.data.labels = labels;
    cgpaChart.data.datasets[0].data = data;
    cgpaChart.update('active');
  }

  /* ── Helpers ─────────────────────────────────────────────────── */

  /** Count occurrences by a key */
  function _countByKey(arr, key) {
    return arr.reduce((acc, item) => {
      const k = item[key] || 'Unknown';
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});
  }

  /** Bucket students into CGPA ranges */
  function _cgpaBuckets(students) {
    const buckets = { '<5': 0, '5-6': 0, '6-7': 0, '7-8': 0, '8-9': 0, '9-10': 0 };
    students.forEach(s => {
      const c = parseFloat(s.cgpa) || 0;
      if      (c < 5)  buckets['<5']++;
      else if (c < 6)  buckets['5-6']++;
      else if (c < 7)  buckets['6-7']++;
      else if (c < 8)  buckets['7-8']++;
      else if (c < 9)  buckets['8-9']++;
      else             buckets['9-10']++;
    });
    return { labels: Object.keys(buckets), data: Object.values(buckets) };
  }

  /** Shared tooltip style */
  function _tooltipStyle() {
    return {
      backgroundColor: '#161f2a',
      borderColor: '#1e2d3d',
      borderWidth: 1,
      titleColor: '#e8eef4',
      bodyColor: '#5a7080',
      padding: 8,
      cornerRadius: 6,
    };
  }

  /** Shared scale style */
  function _scaleStyle() {
    return {
      grid: { color: 'rgba(30,45,61,0.8)', drawBorder: false },
      border: { display: false }
    };
  }

  /* ── Public interface ─────────────────────────────────────────── */
  return {
    init(students, activities) {
      initDeptChart(students);
      initBuildingChart(activities);
      initCgpaChart(students);
    },
    update(students, activities) {
      updateDeptChart(students);
      updateBuildingChart(activities);
      updateCgpaChart(students);
    }
  };
})();
