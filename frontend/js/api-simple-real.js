/**
 * api-simple-real.js — Campus Nexus (Simple Real Data)
 * Simple API that connects to real backend data
 */

const API_BASE = 'http://localhost:5000';
const TIMEOUT_MS = 8000;

/* ── Simple fetch function ───────────────────────────────────── */
async function apiFetch(endpoint) {
  try {
    console.log(`[API] Fetching: ${API_BASE}${endpoint}`);
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log(`[API] Success: ${endpoint}`, data);
    return data;
    
  } catch (error) {
    console.error(`[API] Error for ${endpoint}:`, error.message);
    return null;
  }
}

/* ── Simple API helpers ─────────────────────────────────────── */
const API = {

  /**
   * Fetch list of all students
   */
  getStudents: async () => {
    const data = await apiFetch('/students');
    return Array.isArray(data) ? data : [];
  },

  /**
   * Fetch list of campus buildings
   */
  getBuildings: async () => {
    const data = await apiFetch('/buildings');
    return Array.isArray(data) ? data : [];
  },

  /**
   * Fetch recent activity logs
   */
  getActivities: async () => {
    const data = await apiFetch('/activities');
    return Array.isArray(data) ? data : [];
  },

  /**
   * Fetch assignment submission behavior analytics
   */
  getAssignmentBehavior: async () => {
    const data = await apiFetch('/analytics/assignment_behavior');
    return Array.isArray(data) ? data : [];
  },

  /**
   * Check backend health status
   */
  getHealth: async () => {
    const data = await apiFetch('/health');
    return data || { status: 'offline', message: 'Backend not available' };
  },

  /**
   * Test connection to backend
   */
  testConnection: async () => {
    try {
      const health = await API.getHealth();
      const isConnected = health && health.status !== 'offline';
      console.log(`[API] Connection test: ${isConnected ? 'SUCCESS' : 'FAILED'}`);
      return isConnected;
    } catch (error) {
      console.error('[API] Connection test failed:', error);
      return false;
    }
  }
};

/* ── Simple real-time updates ───────────────────────────────── */
API.startRealTimeUpdates = (callback, interval = 15000) => {
  console.log('[API] Starting real-time updates every', interval, 'ms');
  
  const updateData = async () => {
    try {
      const [students, buildings, activities, analytics] = await Promise.all([
        API.getStudents(),
        API.getBuildings(),
        API.getActivities(),
        API.getAssignmentBehavior()
      ]);
      
      callback({
        students,
        buildings,
        activities,
        analytics,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('[API] Real-time update failed:', error);
    }
  };

  // Initial update
  updateData();
  
  // Set up interval
  const intervalId = setInterval(updateData, interval);
  
  return {
    stop: () => {
      clearInterval(intervalId);
      console.log('[API] Real-time updates stopped');
    }
  };
};

/* ── Connection status monitoring ─────────────────────────────── */
API.monitorConnection = (statusCallback) => {
  let isConnected = false;
  
  const checkConnection = async () => {
    const wasConnected = isConnected;
    isConnected = await API.testConnection();
    
    if (wasConnected !== isConnected) {
      statusCallback(isConnected);
      console.log(`[API] Connection status changed: ${isConnected ? 'CONNECTED' : 'DISCONNECTED'}`);
    }
  };
  
  // Check connection every 3 seconds
  const intervalId = setInterval(checkConnection, 3000);
  
  // Initial check
  checkConnection();
  
  return {
    stop: () => clearInterval(intervalId)
  };
};

/* ── Export API object ─────────────────────────────────────── */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = API;
} else {
  window.API = API;
}

// Auto-test connection on load
console.log('[API] Initializing simple real data connection...');
setTimeout(() => {
  API.testConnection();
}, 1000);
