/**
 * api-real.js — Campus Nexus (Real Data Connection)
 * Ensures frontend connects to real SQLite backend data
 */

const API_BASE = 'http://localhost:5000';
const TIMEOUT_MS = 10000;

/* ── Enhanced fetch with better error handling ───────────────────── */
async function apiFetch(endpoint, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  try {
    console.log(`[API] Fetching: ${API_BASE}${endpoint}`);
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
      signal: controller.signal,
      headers: { 
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      mode: 'cors',
      ...options
    });
    
    clearTimeout(timer);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log(`[API] Success: ${endpoint}`, data);
    return data;
    
  } catch (err) {
    clearTimeout(timer);
    
    if (err.name === 'AbortError') {
      console.error(`[API] Timeout for ${endpoint}`);
      throw new Error(`Request timeout for ${endpoint}`);
    } else {
      console.error(`[API] Error for ${endpoint}:`, err.message);
      throw err;
    }
  }
}

/* ── Real API helpers (no fallbacks) ─────────────────────────────── */
const API = {

  /**
   * Fetch list of all students from real database
   */
  getStudents: async () => {
    try {
      const data = await apiFetch('/students');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('[API] Failed to get students:', error);
      return [];
    }
  },

  /**
   * Fetch list of campus buildings from real database
   */
  getBuildings: async () => {
    try {
      const data = await apiFetch('/buildings');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('[API] Failed to get buildings:', error);
      return [];
    }
  },

  /**
   * Fetch recent activity logs from real database
   */
  getActivities: async () => {
    try {
      const data = await apiFetch('/activities');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('[API] Failed to get activities:', error);
      return [];
    }
  },

  /**
   * Fetch assignment submission behavior analytics from real database
   */
  getAssignmentBehavior: async () => {
    try {
      const data = await apiFetch('/analytics/assignment_behavior');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('[API] Failed to get assignment behavior:', error);
      return [];
    }
  },

  /**
   * Check backend health status
   */
  getHealth: async () => {
    try {
      const data = await apiFetch('/health');
      return data || { status: 'offline', message: 'Backend not available' };
    } catch (error) {
      console.error('[API] Health check failed:', error);
      return { status: 'offline', message: error.message };
    }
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
  },

  /**
   * Get building occupancy analytics
   */
  getBuildingOccupancy: async () => {
    try {
      const data = await apiFetch('/analytics/building_occupancy');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('[API] Failed to get building occupancy:', error);
      return [];
    }
  },

  /**
   * Get department statistics
   */
  getDepartmentStats: async () => {
    try {
      const data = await apiFetch('/analytics/department_stats');
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('[API] Failed to get department stats:', error);
      return [];
    }
  },

  /**
   * Get student trends
   */
  getStudentTrends: async (studentId) => {
    try {
      const data = await apiFetch(`/analytics/student_trends/${studentId}`);
      return data || {};
    } catch (error) {
      console.error('[API] Failed to get student trends:', error);
      return {};
    }
  }
};

/* ── Real-time data polling ───────────────────────────────────── */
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
  let reconnectAttempts = 0;
  const maxReconnectAttempts = 5;
  
  const checkConnection = async () => {
    const wasConnected = isConnected;
    isConnected = await API.testConnection();
    
    if (wasConnected !== isConnected) {
      statusCallback(isConnected);
      
      if (!isConnected) {
        reconnectAttempts++;
        console.log(`[API] Connection lost. Attempt ${reconnectAttempts}/${maxReconnectAttempts}`);
        
        if (reconnectAttempts >= maxReconnectAttempts) {
          console.log('[API] Max reconnect attempts reached');
          return;
        }
      } else {
        reconnectAttempts = 0;
        console.log('[API] Connection restored');
      }
    }
  };
  
  // Check connection every 5 seconds
  const intervalId = setInterval(checkConnection, 5000);
  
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
console.log('[API] Initializing real data connection...');
setTimeout(() => {
  API.testConnection();
}, 500);
