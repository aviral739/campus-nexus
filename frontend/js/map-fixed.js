/**
 * map-fixed.js — Campus Nexus (SQLite Backend)
 * Interactive campus map with real-time student locations
 */

class CampusMap {
  constructor() {
    this.mapContainer = document.getElementById('campus-map');
    this.students = [];
    this.buildings = [];
    this.init();
  }

  async init() {
    console.log('[Map] Initializing campus map...');
    
    // Load data
    await this.loadData();
    
    // Create map
    this.createMap();
    
    // Start real-time updates
    this.startRealTimeUpdates();
    
    console.log('[Map] Campus map initialized');
  }

  async loadData() {
    try {
      const [students, buildings] = await Promise.all([
        API.getStudents(),
        API.getBuildings()
      ]);

      this.students = students || [];
      this.buildings = buildings || [];
      
      console.log(`[Map] Loaded: ${this.students.length} students, ${this.buildings.length} buildings`);
      
    } catch (error) {
      console.error('[Map] Error loading data:', error);
    }
  }

  createMap() {
    if (!this.mapContainer) return;

    // Create SVG campus map
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 400');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '300');
    svg.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
    svg.style.borderRadius = '12px';

    // Define building positions
    const buildingPositions = {
      1: { x: 100, y: 100, name: 'Engineering Block' },
      2: { x: 250, y: 100, name: 'Library' },
      3: { x: 400, y: 100, name: 'Lab Complex' },
      4: { x: 550, y: 100, name: 'Cafeteria' },
      5: { x: 700, y: 100, name: 'Admin Block' },
      6: { x: 175, y: 250, name: 'Sports Complex' },
      7: { x: 400, y: 250, name: 'Hostel Block A' }
    };

    // Draw connections between buildings
    this.drawConnections(svg, buildingPositions);

    // Draw buildings
    this.buildings.forEach(building => {
      const pos = buildingPositions[building.building_id];
      if (pos) {
        this.drawBuilding(svg, pos, building);
      }
    });

    // Draw student locations
    this.drawStudentLocations(svg, buildingPositions);

    // Clear container and add SVG
    this.mapContainer.innerHTML = '';
    this.mapContainer.appendChild(svg);

    // Add legend
    this.addLegend();
  }

  drawConnections(svg, positions) {
    const connections = [
      [1, 2], [2, 3], [3, 4], [4, 5], // Main row
      [2, 6], [3, 7], // Connections to lower buildings
      [1, 6], [5, 7] // Diagonal connections
    ];

    connections.forEach(([from, to]) => {
      const fromPos = positions[from];
      const toPos = positions[to];
      
      if (fromPos && toPos) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', fromPos.x);
        line.setAttribute('y1', fromPos.y);
        line.setAttribute('x2', toPos.x);
        line.setAttribute('y2', toPos.y);
        line.setAttribute('stroke', 'rgba(255, 255, 255, 0.2)');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('stroke-dasharray', '5,5');
        
        svg.appendChild(line);
      }
    });
  }

  drawBuilding(svg, position, building) {
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    // Building rectangle
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', position.x - 40);
    rect.setAttribute('y', position.y - 30);
    rect.setAttribute('width', '80');
    rect.setAttribute('height', '60');
    rect.setAttribute('fill', 'rgba(255, 255, 255, 0.1)');
    rect.setAttribute('stroke', 'rgba(255, 255, 255, 0.5)');
    rect.setAttribute('stroke-width', '2');
    rect.setAttribute('rx', '8');
    
    // Building icon
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    icon.setAttribute('x', position.x);
    icon.setAttribute('y', position.y - 5);
    icon.setAttribute('text-anchor', 'middle');
    icon.setAttribute('fill', '#00ff88');
    icon.setAttribute('font-size', '24');
    icon.textContent = this.getBuildingIcon(building.building_type);
    
    // Building name
    const name = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    name.setAttribute('x', position.x);
    name.setAttribute('y', position.y + 15);
    name.setAttribute('text-anchor', 'middle');
    name.setAttribute('fill', 'white');
    name.setAttribute('font-size', '10');
    name.setAttribute('font-weight', '600');
    name.textContent = building.building_name.substring(0, 15);
    
    // Student count
    const studentCount = this.students.filter(s => s.building_id === building.building_id).length;
    const count = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    count.setAttribute('x', position.x);
    count.setAttribute('y', position.y + 28);
    count.setAttribute('text-anchor', 'middle');
    count.setAttribute('fill', '#00ff88');
    count.setAttribute('font-size', '12');
    count.setAttribute('font-weight', 'bold');
    count.textContent = `${studentCount} students`;
    
    group.appendChild(rect);
    group.appendChild(icon);
    group.appendChild(name);
    group.appendChild(count);
    
    // Add hover effect
    group.addEventListener('mouseenter', () => {
      rect.setAttribute('fill', 'rgba(255, 255, 255, 0.2)');
      this.showBuildingTooltip(building, position);
    });
    
    group.addEventListener('mouseleave', () => {
      rect.setAttribute('fill', 'rgba(255, 255, 255, 0.1)');
      this.hideTooltip();
    });
    
    svg.appendChild(group);
  }

  drawStudentLocations(svg, positions) {
    this.students.forEach(student => {
      const pos = positions[student.building_id];
      if (pos) {
        // Create student marker
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', pos.x + (Math.random() - 0.5) * 60);
        circle.setAttribute('cy', pos.y + (Math.random() - 0.5) * 40);
        circle.setAttribute('r', '4');
        circle.setAttribute('fill', '#00ff88');
        circle.setAttribute('stroke', 'white');
        circle.setAttribute('stroke-width', '1');
        
        // Add animation
        const animate = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
        animate.setAttribute('attributeName', 'r');
        animate.setAttribute('values', '4;6;4');
        animate.setAttribute('dur', '2s');
        animate.setAttribute('repeatCount', 'indefinite');
        
        circle.appendChild(animate);
        svg.appendChild(circle);
      }
    });
  }

  getBuildingIcon(buildingType) {
    const icons = {
      'Academic': '🏫',
      'Library': '📚',
      'Laboratory': '🔬',
      'Cafeteria': '🍽️',
      'Administrative': '🏢',
      'Sports': '⚽',
      'Hostel': '🏠'
    };
    return icons[buildingType] || '🏢';
  }

  showBuildingTooltip(building, position) {
    // Create tooltip
    const tooltip = document.createElement('div');
    tooltip.id = 'map-tooltip';
    tooltip.style.cssText = `
      position: absolute;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 0.75rem;
      border-radius: 8px;
      font-size: 0.875rem;
      z-index: 1000;
      pointer-events: none;
      border: 1px solid rgba(255, 255, 255, 0.2);
    `;
    
    const studentCount = this.students.filter(s => s.building_id === building.building_id).length;
    const capacity = building.capacity || 0;
    const occupancy = capacity > 0 ? Math.round((studentCount / capacity) * 100) : 0;
    
    tooltip.innerHTML = `
      <div style="font-weight: 600; margin-bottom: 0.25rem;">${building.building_name}</div>
      <div>Type: ${building.building_type}</div>
      <div>Capacity: ${capacity}</div>
      <div>Current: ${studentCount} (${occupancy}%)</div>
      <div>Department: ${building.department || 'N/A'}</div>
    `;
    
    document.body.appendChild(tooltip);
    
    // Position tooltip
    const rect = this.mapContainer.getBoundingClientRect();
    tooltip.style.left = `${rect.left + position.x - 100}px`;
    tooltip.style.top = `${rect.top + position.y - 100}px`;
  }

  hideTooltip() {
    const tooltip = document.getElementById('map-tooltip');
    if (tooltip) {
      tooltip.remove();
    }
  }

  addLegend() {
    const legend = document.createElement('div');
    legend.style.cssText = `
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin-top: 1rem;
      font-size: 0.875rem;
      color: rgba(255, 255, 255, 0.7);
    `;
    
    legend.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <div style="width: 12px; height: 12px; background: #00ff88; border-radius: 50%;"></div>
        <span>Student Location</span>
      </div>
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <div style="width: 12px; height: 12px; background: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.5);"></div>
        <span>Building</span>
      </div>
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <div style="width: 20px; height: 2px; background: rgba(255, 255, 255, 0.2); border-top: 2px dashed rgba(255, 255, 255, 0.5);"></div>
        <span>Path</span>
      </div>
    `;
    
    this.mapContainer.appendChild(legend);
  }

  startRealTimeUpdates() {
    // Update map every 30 seconds
    setInterval(async () => {
      await this.loadData();
      this.createMap();
    }, 30000);
  }
}

// Initialize map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('campus-map')) {
    window.campusMap = new CampusMap();
  }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CampusMap;
}
