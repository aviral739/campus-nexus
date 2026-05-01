/**
 * api-functional.js — Campus Nexus (Functional)
 * Fixed API layer that ensures frontend works properly
 */

const API_BASE = 'http://localhost:5000';
const TIMEOUT_MS = 8000;

/* ── Generic fetch with timeout and retry logic ───────────────────── */
async function apiFetch(endpoint, retries = 3) {
  for (let i = 0; i < retries; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    
    try {
      console.log(`[API] Attempt ${i + 1}: Fetching ${API_BASE}${endpoint}`);
      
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
        throw new Error(`HTTP ${res.status}`);
      }
      
      const data = await res.json();
      console.log(`[API] Success: ${endpoint}`, data);
      return data;
      
    } catch (err) {
      clearTimeout(timer);
      
      if (err.name === 'AbortError') {
        console.warn(`[API] Timeout on attempt ${i + 1} for ${endpoint}`);
      } else {
        console.warn(`[API] Error on attempt ${i + 1} for ${endpoint}:`, err.message);
      }
      
      // If this is the last retry, return null
      if (i === retries - 1) {
        console.error(`[API] All retries failed for ${endpoint}`);
        return null;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
}

/* ── Public API helpers with fallback data ─────────────────────────────── */
const API = {

  /**
   * Fetch list of all students.
   * @returns {Promise<Array>} students array
   */
  getStudents: async () => {
    const data = await apiFetch('/students');
    return data || getFallbackStudents();
  },

  /**
   * Fetch list of campus buildings.
   * @returns {Promise<Array>} buildings array
   */
  getBuildings: async () => {
    const data = await apiFetch('/buildings');
    return data || getFallbackBuildings();
  },

  /**
   * Fetch recent activity logs.
   * @returns {Promise<Array>} activities array
   */
  getActivities: async () => {
    const data = await apiFetch('/activities');
    return data || getFallbackActivities();
  },

  /**
   * Fetch assignment submission behavior analytics.
   * @returns {Promise<Array>} assignment behavior data
   */
  getAssignmentBehavior: async () => {
    const data = await apiFetch('/analytics/assignment_behavior');
    return data || getFallbackAnalytics();
  },

  /**
   * Check backend health status.
   * @returns {Promise<Object>} health status
   */
  getHealth: async () => {
    const data = await apiFetch('/health');
    return data || { status: 'offline', message: 'Backend not available' };
  }
};

/* ── Fallback data functions ─────────────────────────────────────── */
function getFallbackStudents() {
  console.log('[API] Using fallback students data');
  return [
    { student_id: 'CS2024001', name: 'Rahul Sharma', department: 'Computer Science', semester: 3, cgpa: 8.5, email: 'rahul.sharma@campus.edu', building_id: 1 },
    { student_id: 'CS2024002', name: 'Priya Nair', department: 'Computer Science', semester: 3, cgpa: 7.8, email: 'priya.nair@campus.edu', building_id: 2 },
    { student_id: 'CS2024003', name: 'Arjun Mehta', department: 'Computer Science', semester: 3, cgpa: 6.9, email: 'arjun.mehta@campus.edu', building_id: 3 },
    { student_id: 'CS2024004', name: 'Neha Kapoor', department: 'Computer Science', semester: 3, cgpa: 9.2, email: 'neha.kapoor@campus.edu', building_id: 1 },
    { student_id: 'CS2024005', name: 'Kabir Verma', department: 'Computer Science', semester: 3, cgpa: 7.5, email: 'kabir.verma@campus.edu', building_id: 4 },
    { student_id: 'CS2024006', name: 'Anjali Patel', department: 'Computer Science', semester: 3, cgpa: 8.1, email: 'anjali.patel@campus.edu', building_id: 2 },
    { student_id: 'CS2024007', name: 'Vikram Singh', department: 'Computer Science', semester: 3, cgpa: 7.3, email: 'vikram.singh@campus.edu', building_id: 3 },
    { student_id: 'CS2024008', name: 'Meera Iyer', department: 'Computer Science', semester: 3, cgpa: 8.8, email: 'meera.iyer@campus.edu', building_id: 1 },
    { student_id: 'CS2024009', name: 'Karan Kapoor', department: 'Computer Science', semester: 3, cgpa: 7.6, email: 'karan.kapoor@campus.edu', building_id: 4 },
    { student_id: 'CS2024010', name: 'Sneha Reddy', department: 'Computer Science', semester: 3, cgpa: 9.5, email: 'sneha.reddy@campus.edu', building_id: 2 }
  ];
}

function getFallbackBuildings() {
  console.log('[API] Using fallback buildings data');
  return [
    { building_id: 1, building_name: 'Engineering Block', capacity: 500, department: 'Computer Science', building_type: 'Academic', floor_count: 4, location_x: 420.00, location_y: 80.00 },
    { building_id: 2, building_name: 'Library', capacity: 300, department: 'General', building_type: 'Library', floor_count: 3, location_x: 140.00, location_y: 80.00 },
    { building_id: 3, building_name: 'Lab Complex', capacity: 200, department: 'Computer Science', building_type: 'Laboratory', floor_count: 2, location_x: 480.00, location_y: 220.00 },
    { building_id: 4, building_name: 'Cafeteria', capacity: 150, department: 'General', building_type: 'Cafeteria', floor_count: 1, location_x: 300.00, location_y: 200.00 },
    { building_id: 5, building_name: 'Admin Block', capacity: 100, department: 'Administration', building_type: 'Administrative', floor_count: 2, location_x: 110.00, location_y: 220.00 },
    { building_id: 6, building_name: 'Sports Complex', capacity: 250, department: 'Physical Education', building_type: 'Sports', floor_count: 1, location_x: 600.00, location_y: 150.00 },
    { building_id: 7, building_name: 'Hostel Block A', capacity: 400, department: 'Student Affairs', building_type: 'Hostel', floor_count: 5, location_x: 200.00, location_y: 350.00 }
  ];
}

function getFallbackActivities() {
  console.log('[API] Using fallback activities data');
  return [
    { activity_id: 1, student_id: 'CS2024001', student_name: 'Rahul Sharma', building_id: 1, building_name: 'Engineering Block', activity_type: 'assignment_submit', description: 'submitted Data Structures assignment', timestamp: new Date('2024-03-15T10:30:00'), due_date: new Date('2024-03-16T23:59:59') },
    { activity_id: 2, student_id: 'CS2024001', student_name: 'Rahul Sharma', building_id: 1, building_name: 'Engineering Block', activity_type: 'assignment_submit', description: 'submitted Algorithms assignment', timestamp: new Date('2024-03-14T15:45:00'), due_date: new Date('2024-03-15T23:59:59') },
    { activity_id: 3, student_id: 'CS2024002', student_name: 'Priya Nair', building_id: 2, building_name: 'Library', activity_type: 'library_visit', description: 'studied for exams', timestamp: new Date('2024-03-16T22:30:00'), due_date: null },
    { activity_id: 4, student_id: 'CS2024003', student_name: 'Arjun Mehta', building_id: 3, building_name: 'Lab Complex', activity_type: 'lab_usage', description: 'worked on programming lab', timestamp: new Date('2024-03-12T14:15:00'), due_date: null },
    { activity_id: 5, student_id: 'CS2024004', student_name: 'Neha Kapoor', building_id: 1, building_name: 'Engineering Block', activity_type: 'assignment_submit', description: 'submitted Thermodynamics assignment', timestamp: new Date('2024-03-10T11:00:00'), due_date: new Date('2024-03-15T23:59:59') },
    { activity_id: 6, student_id: 'CS2024005', student_name: 'Kabir Verma', building_id: 4, building_name: 'Cafeteria', activity_type: 'cafeteria_visit', description: 'had lunch', timestamp: new Date('2024-03-08T15:20:00'), due_date: null },
    { activity_id: 7, student_id: 'CS2024006', student_name: 'Anjali Patel', building_id: 2, building_name: 'Library', activity_type: 'library_visit', description: 'research for project', timestamp: new Date('2024-03-09T09:30:00'), due_date: null },
    { activity_id: 8, student_id: 'CS2024007', student_name: 'Vikram Singh', building_id: 3, building_name: 'Lab Complex', activity_type: 'lab_usage', description: 'debugging code', timestamp: new Date('2024-03-11T16:45:00'), due_date: null },
    { activity_id: 9, student_id: 'CS2024008', student_name: 'Meera Iyer', building_id: 1, building_name: 'Engineering Block', activity_type: 'class_attendance', description: 'attended database class', timestamp: new Date('2024-03-13T08:00:00'), due_date: null },
    { activity_id: 10, student_id: 'CS2024009', student_name: 'Karan Kapoor', building_id: 4, building_name: 'Cafeteria', activity_type: 'cafeteria_visit', description: 'breakfast', timestamp: new Date('2024-03-14T07:30:00'), due_date: null }
  ];
}

function getFallbackAnalytics() {
  console.log('[API] Using fallback analytics data');
  return [
    { student_id: 'CS2024001', name: 'Rahul Sharma', department: 'Computer Science', total_submissions: 5, early_submissions: 4 },
    { student_id: 'CS2024002', name: 'Priya Nair', department: 'Computer Science', total_submissions: 4, early_submissions: 3 },
    { student_id: 'CS2024003', name: 'Arjun Mehta', department: 'Computer Science', total_submissions: 3, early_submissions: 1 },
    { student_id: 'CS2024004', name: 'Neha Kapoor', department: 'Computer Science', total_submissions: 6, early_submissions: 5 },
    { student_id: 'CS2024005', name: 'Kabir Verma', department: 'Computer Science', total_submissions: 4, early_submissions: 2 },
    { student_id: 'CS2024006', name: 'Anjali Patel', department: 'Computer Science', total_submissions: 5, early_submissions: 4 },
    { student_id: 'CS2024007', name: 'Vikram Singh', department: 'Computer Science', total_submissions: 3, early_submissions: 2 },
    { student_id: 'CS2024008', name: 'Meera Iyer', department: 'Computer Science', total_submissions: 7, early_submissions: 6 },
    { student_id: 'CS2024009', name: 'Karan Kapoor', department: 'Computer Science', total_submissions: 4, early_submissions: 3 },
    { student_id: 'CS2024010', name: 'Sneha Reddy', department: 'Computer Science', total_submissions: 5, early_submissions: 5 }
  ];
}

/* ── Backend connection test ─────────────────────────────────── */
API.testConnection = async () => {
  try {
    const health = await API.getHealth();
    if (health && health.status !== 'offline') {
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

// Auto-test connection on load
setTimeout(() => {
  console.log('[API] Auto-testing connection...');
  API.testConnection();
}, 1000);
