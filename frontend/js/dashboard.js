/**
 * dashboard.js — Campus Nexus
 * Main controller:
 *  - Bootstraps all UI modules
 *  - Polls backend APIs every 15 seconds
 *  - Updates stats, feed, map, and charts
 */

/* ── State ──────────────────────────────────────────────────── */
const State = {
  students:       [],
  buildings:      [],
  activities:     [],
  seenActivityIds: new Set(),
  initialized:    false,
};

const REFRESH_MS = 15_000;

/* ── Clock ──────────────────────────────────────────────────── */
function startClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-IN', { hour12: false });
  }
  tick();
  setInterval(tick, 1000);
}

/* ── Stat card number animation ─────────────────────────────── */
function animateCounter(el, target, decimals = 0, duration = 1200) {
  const start = performance.now();
  const from  = parseFloat(el.textContent) || 0;

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    const value = from + (target - from) * ease;
    el.textContent = decimals > 0 ? value.toFixed(decimals) : Math.round(value);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ── Update stat cards ──────────────────────────────────────── */
function updateStats(students, buildings, activities) {
  const avgCgpa = students.length
    ? students.reduce((s, st) => s + parseFloat(st.cgpa || 0), 0) / students.length
    : 0;

  animateCounter(document.getElementById('val-students'),  students.length);
  animateCounter(document.getElementById('val-buildings'),  buildings.length);
  animateCounter(document.getElementById('val-activities'), activities.length);
  animateCounter(document.getElementById('val-cgpa'),       avgCgpa, 2);
}

/* ── Detect activity type for feed styling ──────────────────── */
function detectType(activityType = '') {
  const t = activityType.toLowerCase();
  if (t.includes('study'))                     return 'study';
  if (t.includes('enter') || t.includes('join')) return 'enter';
  if (t.includes('lab'))                        return 'lab';
  return 'other';
}

/* ── Format timestamp ───────────────────────────────────────── */
function fmtTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });
  } catch {
    return '--:--:--';
  }
}

/* ── Get initials from name ─────────────────────────────────── */
function initials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

/* ── Render a single feed item ──────────────────────────────── */
function renderFeedItem(activity) {
  const type = detectType(activity.activity_type);
  const li   = document.createElement('li');
  li.className = 'feed-item';
  li.dataset.type = type;
  li.dataset.id   = activity.activity_id;

  li.innerHTML = `
    <div class="feed-avatar">${initials(activity.student_name)}</div>
    <div class="feed-content">
      <div class="feed-name">${_esc(activity.student_name)}</div>
      <div class="feed-action">${_esc(activity.activity_type)}</div>
      <span class="feed-building">${_esc(activity.building_name)}</span>
      <div class="feed-time">${fmtTime(activity.timestamp)}</div>
    </div>
  `;
  return li;
}

/* ── HTML-escape helper ─────────────────────────────────────── */
function _esc(str = '') {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ── Update live feed ───────────────────────────────────────── */
function updateFeed(activities) {
  const feed  = document.getElementById('activity-feed');
  const count = document.getElementById('feed-count');
  if (!feed) return;

  // Sort newest first
  const sorted = [...activities].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  // Find new items
  const newItems = sorted.filter(a => !State.seenActivityIds.has(a.activity_id));

  if (!State.initialized && sorted.length > 0) {
    // First load: render latest 10
    feed.innerHTML = '';
    sorted.slice(0, 10).forEach(a => {
      State.seenActivityIds.add(a.activity_id);
      feed.appendChild(renderFeedItem(a));
    });
  } else {
    // Incremental: prepend new items
    newItems.forEach(a => {
      State.seenActivityIds.add(a.activity_id);
      const li = renderFeedItem(a);
      feed.prepend(li);

      // Trigger map highlight + particle
      CampusMap.highlight(a.building_name);
      CampusMap.sendParticle(a.building_name);
    });

    // Trim feed to 30 items
    while (feed.children.length > 30) {
      feed.removeChild(feed.lastChild);
    }
  }

  if (count) {
    count.textContent = `${activities.length} event${activities.length !== 1 ? 's' : ''}`;
  }

  // Empty state
  if (feed.children.length === 0) {
    feed.innerHTML = '<div class="feed-empty">No activity recorded yet…</div>';
  }
}

/* ── Update last-refresh timestamp in footer ────────────────── */
function updateRefreshTime() {
  const el = document.getElementById('last-refresh');
  if (el) el.textContent = `Last refresh: ${new Date().toLocaleTimeString('en-IN', { hour12: false })}`;
}

/* ── Full data refresh ──────────────────────────────────────── */
async function refresh() {
  const [students, buildings, activities] = await Promise.all([
    API.getStudents(),
    API.getBuildings(),
    API.getActivities(),
  ]);

  State.students   = students   || State.students;
  State.buildings  = buildings  || State.buildings;
  State.activities = activities || State.activities;

  updateStats(State.students, State.buildings, State.activities);
  updateFeed(State.activities);
  Charts.update(State.students, State.activities);
  updateRefreshTime();

  State.initialized = true;
}

/* ── Bootstrap ──────────────────────────────────────────────── */
async function boot() {
  startClock();
  CampusMap.init();

  // Initial data fetch
  const [students, buildings, activities] = await Promise.all([
    API.getStudents(),
    API.getBuildings(),
    API.getActivities(),
  ]);

  State.students   = students   || [];
  State.buildings  = buildings  || [];
  State.activities = activities || [];

  updateStats(State.students, State.buildings, State.activities);
  updateFeed(State.activities);
  Charts.init(State.students, State.activities);
  updateRefreshTime();

  State.initialized = true;

  // Highlight most recent building from activities
  const latest = [...State.activities].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  )[0];
  if (latest) CampusMap.highlight(latest.building_name);

  // Start polling
  setInterval(refresh, REFRESH_MS);
}

// Kick off when DOM is ready
document.addEventListener('DOMContentLoaded', boot);
