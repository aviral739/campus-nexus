/**
 * api.js — Campus Nexus
 * Centralised API layer for all backend requests.
 * All functions return parsed JSON or fallback mock data
 * so the UI stays functional even when backend is offline.
 */

const API_BASE = 'http://localhost:5000';
const TIMEOUT_MS = 6000;

/* ── Generic fetch with timeout ────────────────────────────── */
async function apiFetch(endpoint) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      signal: controller.signal,
      headers: { 
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      mode: 'cors'
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn(`[API] ${endpoint} failed:`, err.message);
    return null;
  }
}

/* ── Public API helpers ─────────────────────────────────────── */
const API = {

  /**
   * Fetch list of all students.
   * @returns {Promise<Array>} students array
   */
  getStudents: async () => {
    const data = await apiFetch('/students');
    return data || MOCK.students;
  },

  /**
   * Fetch list of campus buildings.
   * @returns {Promise<Array>} buildings array
   */
  getBuildings: async () => {
    const data = await apiFetch('/buildings');
    return data || MOCK.buildings;
  },

  /**
   * Fetch recent activity logs.
   * @returns {Promise<Array>} activities array (newest last or first)
   */
  getActivities: async () => {
    const data = await apiFetch('/activities');
    return data || MOCK.activities;
  },

  /**
   * Fetch assignment submission behavior analytics.
   * @returns {Promise<Array>} assignment behavior data
   */
  getAssignmentBehavior: async () => {
    const data = await apiFetch('/analytics/assignment_behavior');
    return data || [];
  }
};

/* ── Mock / fallback data ───────────────────────────────────── */
// Used when backend is unreachable (demo / offline mode)
const MOCK = {
  students: [
    { student_id: 1, name: 'Rahul Sharma',    department: 'Computer Science', semester: 4, cgpa: 8.7 },
    { student_id: 2, name: 'Priya Nair',      department: 'Electronics',      semester: 3, cgpa: 9.1 },
    { student_id: 3, name: 'Arjun Mehta',     department: 'Mechanical',       semester: 5, cgpa: 7.8 },
    { student_id: 4, name: 'Anjali Patel',    department: 'Computer Science', semester: 2, cgpa: 8.4 },
    { student_id: 5, name: 'Vikram Singh',    department: 'Civil',            semester: 6, cgpa: 7.2 },
    { student_id: 6, name: 'Meera Iyer',      department: 'Electronics',      semester: 4, cgpa: 9.3 },
    { student_id: 7, name: 'Karan Kapoor',    department: 'Mechanical',       semester: 3, cgpa: 8.0 },
    { student_id: 8, name: 'Sneha Reddy',     department: 'Computer Science', semester: 5, cgpa: 9.0 },
    { student_id: 9, name: 'Dev Malhotra',    department: 'Civil',            semester: 1, cgpa: 7.5 },
    { student_id:10, name: 'Tanya Bose',      department: 'Electronics',      semester: 6, cgpa: 8.8 },
  ],

  buildings: [
    { building_id: 1, building_name: 'Engineering Block' },
    { building_id: 2, building_name: 'Library'           },
    { building_id: 3, building_name: 'Lab Complex'       },
    { building_id: 4, building_name: 'Cafeteria'         },
    { building_id: 5, building_name: 'Admin Block'       },
  ],

  activities: [
    { activity_id:1, student_name:'Rahul Sharma',  activity_type:'started studying', building_name:'Library',          timestamp: new Date(Date.now()-60000).toISOString() },
    { activity_id:2, student_name:'Priya Nair',    activity_type:'entered',          building_name:'Admin Block',      timestamp: new Date(Date.now()-45000).toISOString() },
    { activity_id:3, student_name:'Arjun Mehta',   activity_type:'started Lab session', building_name:'Lab Complex',  timestamp: new Date(Date.now()-30000).toISOString() },
    { activity_id:4, student_name:'Anjali Patel',  activity_type:'started studying', building_name:'Library',          timestamp: new Date(Date.now()-20000).toISOString() },
    { activity_id:5, student_name:'Vikram Singh',  activity_type:'entered',          building_name:'Engineering Block',timestamp: new Date(Date.now()-10000).toISOString() },
  ]
};
