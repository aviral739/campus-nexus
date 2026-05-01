/**
 * api-fixed.js — Campus Nexus (SQLite Backend)
 * Centralised API layer for SQLite backend requests.
 * Connects to the SQLite backend server at localhost:5000
 */

const API_BASE = 'http://localhost:5000';
const TIMEOUT_MS = 8000;

/* ── Generic fetch with timeout ────────────────────────────── */
async function apiFetch(endpoint) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  try {
    console.log(`[API] Fetching: ${API_BASE}${endpoint}`);
    
    const res = await fetch(`${API_BASE}${endpoint}`, {
      signal: controller.signal,
      headers: { 
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      mode: 'cors'
    });
    
    clearTimeout(timer);
    
    if (!res.ok) {
      console.error(`[API] HTTP ${res.status} for ${endpoint}`);
      throw new Error(`HTTP ${res.status}`);
    }
    
    const data = await res.json();
    console.log(`[API] Success: ${endpoint}`, data);
    return data;
    
  } catch (err) {
    clearTimeout(timer);
    console.warn(`[API] ${endpoint} failed:`, err.message);
    
    // Try to provide helpful error message
    if (err.name === 'AbortError') {
      console.error('[API] Request timeout - backend may not be running');
    } else if (err.message.includes('Failed to fetch')) {
      console.error('[API] Connection failed - make sure backend server is running on port 5000');
    }
    
    return null;
  }
}

/* ── Public API helpers ─────────────────────────────────────── */
const API = {

  /**
   * Fetch list of all students from SQLite database.
   * @returns {Promise<Array>} students array
   */
  getStudents: async () => {
    const data = await apiFetch('/students');
    return data || [];
  },

  /**
   * Fetch list of campus buildings from SQLite database.
   * @returns {Promise<Array>} buildings array
   */
  getBuildings: async () => {
    const data = await apiFetch('/buildings');
    return data || [];
  },

  /**
   * Fetch recent activity logs from SQLite database.
   * @returns {Promise<Array>} activities array
   */
  getActivities: async () => {
    const data = await apiFetch('/activities');
    return data || [];
  },

  /**
   * Fetch assignment submission behavior analytics from SQLite.
   * @returns {Promise<Array>} assignment behavior data
   */
  getAssignmentBehavior: async () => {
    const data = await apiFetch('/analytics/assignment_behavior');
    return data || [];
  },

  /**
   * Check backend health status.
   * @returns {Promise<Object>} health status
   */
  getHealth: async () => {
    const data = await apiFetch('/health');
    return data || null;
  },

  /**
   * Fetch building occupancy analytics.
   * @returns {Promise<Array>} building occupancy data
   */
  getBuildingOccupancy: async () => {
    const data = await apiFetch('/analytics/building_occupancy');
    return data || [];
  },

  /**
   * Fetch department statistics.
   * @returns {Promise<Array>} department statistics
   */
  getDepartmentStats: async () => {
    const data = await apiFetch('/analytics/department_stats');
    return data || [];
  }
};

/* ── Backend connection test ─────────────────────────────────── */
API.testConnection = async () => {
  try {
    const health = await API.getHealth();
    if (health) {
      console.log('[API] Backend connection successful:', health.status);
      return true;
    }
    return false;
  } catch (error) {
    console.error('[API] Backend connection test failed:', error);
    return false;
  }
};

/* ── Export API object ─────────────────────────────────────── */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = API;
} else {
  window.API = API;
}
