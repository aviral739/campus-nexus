/**
 * map.js — Campus Nexus
 * Renders a clean 2D SVG campus map with animated building nodes.
 * Highlights buildings on activity events and shows student particles.
 */

const CampusMap = (() => {

  /* ── Building layout positions (percentages of SVG viewBox 0 0 600 340) ── */
  const BUILDING_POSITIONS = {
    'Library':           { x: 140, y: 80, abbr: 'LIB' },
    'Engineering Block': { x: 420, y: 80, abbr: 'ENG' },
    'Lab Complex':       { x: 480, y: 220, abbr: 'LAB' },
    'Cafeteria':         { x: 300, y: 200, abbr: 'CAF' },
    'Admin Block':       { x: 110, y: 220, abbr: 'ADM' },
  };

  /* Connection edges between buildings */
  const EDGES = [
    ['Library',           'Engineering Block'],
    ['Library',           'Admin Block'],
    ['Library',           'Cafeteria'],
    ['Engineering Block', 'Lab Complex'],
    ['Engineering Block', 'Cafeteria'],
    ['Cafeteria',         'Lab Complex'],
    ['Cafeteria',         'Admin Block'],
  ];

  const NS = 'http://www.w3.org/2000/svg';
  let svgEl = null;
  const nodeEls = {}; // building_name -> { g, ring, core, dot }

  /* ── Initialise SVG map ─────────────────────────────────── */
  function init() {
    const container = document.getElementById('campus-map');
    if (!container) return;

    svgEl = document.createElementNS(NS, 'svg');
    svgEl.setAttribute('viewBox', '0 0 600 340');
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    container.appendChild(svgEl);

    _drawEdges();
    _drawCentralHub();
    _drawNodes();
  }

  /* ── Draw connection lines ──────────────────────────────────── */
  function _drawEdges() {
    EDGES.forEach(([a, b]) => {
      const pa = BUILDING_POSITIONS[a];
      const pb = BUILDING_POSITIONS[b];
      if (!pa || !pb) return;

      const line = document.createElementNS(NS, 'path');
      const mx = (pa.x + pb.x) / 2;
      const my = (pa.y + pb.y) / 2;
      line.setAttribute('d', `M${pa.x},${pa.y} Q${mx},${my} ${pb.x},${pb.y}`);
      line.setAttribute('class', 'map-line');
      svgEl.appendChild(line);
    });
  }

  /* ── Draw a subtle central hub marker ──────────────────────── */
  function _drawCentralHub() {
    const cx = 300, cy = 170;
    const hub = document.createElementNS(NS, 'g');

    const circle = document.createElementNS(NS, 'circle');
    circle.setAttribute('cx', cx); circle.setAttribute('cy', cy);
    circle.setAttribute('r', 22);
    circle.setAttribute('fill', 'rgba(0,212,170,0.04)');
    circle.setAttribute('stroke', 'rgba(0,212,170,0.2)');
    circle.setAttribute('stroke-width', '1');
    circle.setAttribute('stroke-dasharray', '3 4');
    hub.appendChild(circle);

    const label = document.createElementNS(NS, 'text');
    label.setAttribute('x', cx); label.setAttribute('y', cy + 4);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('font-family', 'Space Mono, monospace');
    label.setAttribute('font-size', '7');
    label.setAttribute('fill', 'rgba(0,212,170,0.4)');
    label.setAttribute('letter-spacing', '1');
    label.textContent = 'NEXUS';
    hub.appendChild(label);

    svgEl.appendChild(hub);
  }

  /* ── Draw building nodes ────────────────────────────────────── */
  function _drawNodes() {
    Object.entries(BUILDING_POSITIONS).forEach(([name, pos]) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'building-node');
      g.setAttribute('transform', `translate(${pos.x},${pos.y})`);
      g.setAttribute('data-building', name);

      // Outer ring
      const ring = document.createElementNS(NS, 'circle');
      ring.setAttribute('r', '28'); ring.setAttribute('class', 'node-ring');

      // Core
      const core = document.createElementNS(NS, 'circle');
      core.setAttribute('r', '20'); core.setAttribute('class', 'node-core');

      // Abbreviation dot (small inner circle)
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('r', '5'); dot.setAttribute('class', 'node-dot');

      // Label
      const label = document.createElementNS(NS, 'text');
      label.setAttribute('y', '40'); label.setAttribute('class', 'node-label');
      label.textContent = name;

      // Sub-label (abbreviation)
      const sub = document.createElementNS(NS, 'text');
      sub.setAttribute('y', '-6'); sub.setAttribute('class', 'node-sub');
      sub.textContent = pos.abbr;

      g.append(ring, core, dot, sub, label);
      svgEl.appendChild(g);

      // Tooltip on hover
      g.addEventListener('mouseenter', () => _showTooltip(g, name));
      g.addEventListener('mouseleave', _hideTooltip);

      nodeEls[name] = { g, ring, core, dot };
    });
  }

  /* ── Tooltip ─────────────────────────────────────────────────── */
  let tooltipEl = null;
  function _showTooltip(nodeG, name) {
    _hideTooltip();
    tooltipEl = document.createElementNS(NS, 'g');
    const pos = BUILDING_POSITIONS[name];
    const tx = pos.x + 35;
    const ty = pos.y - 20;

    const bg = document.createElementNS(NS, 'rect');
    bg.setAttribute('x', tx); bg.setAttribute('y', ty - 12);
    bg.setAttribute('width', 120); bg.setAttribute('height', 20);
    bg.setAttribute('rx', 4);
    bg.setAttribute('fill', '#161f2a');
    bg.setAttribute('stroke', '#1e2d3d');
    bg.setAttribute('stroke-width', 1);

    const txt = document.createElementNS(NS, 'text');
    txt.setAttribute('x', tx + 8); txt.setAttribute('y', ty + 2);
    txt.setAttribute('font-family', 'Space Mono, monospace');
    txt.setAttribute('font-size', 9);
    txt.setAttribute('fill', '#e8eef4');
    txt.textContent = name;

    tooltipEl.append(bg, txt);
    svgEl.appendChild(tooltipEl);
  }
  function _hideTooltip() {
    if (tooltipEl) { tooltipEl.remove(); tooltipEl = null; }
  }

  /* ── Highlight a building on activity ──────────────────────── */
  function highlight(buildingName) {
    // Remove all active states
    Object.values(nodeEls).forEach(({ g }) => g.classList.remove('is-active'));

    const node = nodeEls[buildingName];
    if (!node) return;

    node.g.classList.add('is-active');

    // Ping animation
    _doPing(buildingName);

    // Remove active state after 12 seconds
    setTimeout(() => {
      node.g.classList.remove('is-active');
    }, 12000);
  }

  /* ── Ripple / ping on event ──────────────────────────────────── */
  function _doPing(buildingName) {
    const pos = BUILDING_POSITIONS[buildingName];
    if (!pos) return;

    const ping = document.createElementNS(NS, 'circle');
    ping.setAttribute('cx', pos.x); ping.setAttribute('cy', pos.y);
    ping.setAttribute('r', '28');
    ping.setAttribute('fill', 'none');
    ping.setAttribute('stroke', 'rgba(0,212,170,0.7)');
    ping.setAttribute('stroke-width', '1.5');
    ping.setAttribute('class', 'node-ping');
    svgEl.appendChild(ping);

    // Remove after animation
    ping.addEventListener('animationend', () => ping.remove());
  }

  /* ── Animate a student particle toward a building ───────────── */
  function sendParticle(buildingName) {
    const pos = BUILDING_POSITIONS[buildingName];
    if (!pos || !svgEl) return;

    // Start from approximate center
    const startX = 300 + (Math.random() - 0.5) * 60;
    const startY = 170 + (Math.random() - 0.5) * 40;

    const particle = document.createElementNS(NS, 'circle');
    particle.setAttribute('cx', startX); particle.setAttribute('cy', startY);
    particle.setAttribute('r', '5');
    particle.setAttribute('fill', 'rgba(0,212,170,0.9)');
    particle.setAttribute('class', 'student-particle');
    svgEl.appendChild(particle);

    // Animate with WAAPI
    particle.animate(
      [
        { cx: `${startX}px`, cy: `${startY}px`, opacity: 1, r: '5px' },
        { cx: `${pos.x}px`,  cy: `${pos.y}px`, opacity: 0, r: '2px' }
      ],
      { duration: 900, easing: 'ease-in', fill: 'forwards' }
    ).onfinish = () => particle.remove();
  }

  return { init, highlight, sendParticle };
})();
