# 🔧 Assignment Analytics - Debug & Setup Guide

## 🚨 **Issue Diagnosis**

The "Assignment Submission Behavior is not available" error indicates the analytics module isn't loading properly. Let's fix this step by step.

---

## 🔍 **Debugging Steps**

### **Step 1: Test Individual Components**

**Open this test file in your browser:**
```
frontend/test-analytics.html
```

This will test:
- ✅ **API Connection**: Can your backend fetch assignment data?
- ✅ **Module Loading**: Is the analytics.js script loading correctly?
- ✅ **Console Errors**: Any JavaScript errors preventing initialization?

### **Step 2: Check Browser Console**

Open your main dashboard (`frontend/index.html`) and press **F12** to open browser console.

**Look for these errors:**
- `AssignmentAnalytics is not defined`
- `Cannot read property 'init' of undefined`
- `Failed to fetch assignment data`
- `Network error when fetching resources`

### **Step 3: Verify File Loading**

**Check these files are loading:**
1. Open browser Network tab (F12 → Network)
2. Refresh `frontend/index.html`
3. Look for these files:
   - `js/api.js` ✅
   - `js/analytics.js` ✅
   - `js/dashboard.js` ✅
   - `js/charts.js` ✅
   - `js/map.js` ✅

**Red indicators mean files aren't loading.**

---

## 🛠️ **Common Issues & Fixes**

### **Issue 1: Module Loading Order**
**Problem**: Analytics module loads before API is ready
**Fix**: Ensure proper script order in index.html
```html
<!-- Correct order -->
<script src="js/api.js"></script>
<script src="js/analytics.js"></script>
<script src="js/dashboard.js"></script>
```

### **Issue 2: Database Connection**
**Problem**: Backend not running or database not updated
**Fix**: 
```bash
# Start backend
cd backend
node server.js

# Check database
mysql -u root -p campus_nexus -e "SELECT COUNT(*) FROM activity_log WHERE activity_type='assignment_submit';"
```

### **Issue 3: API Endpoint Error**
**Problem**: `/analytics/assignment_behavior` endpoint not working
**Fix**: Check server.js for correct endpoint
```javascript
// Verify this line exists in server.js
app.get('/analytics/assignment_behavior', async (req, res) => {
    // ... implementation
});
```

### **Issue 4: JavaScript Errors**
**Problem**: Syntax errors in analytics.js
**Fix**: Check console for specific error messages
```javascript
// Common errors to look for:
- Unexpected token '{' 
- Cannot read property of undefined
- Function is not a constructor
```

---

## 🔧 **Quick Fixes**

### **Fix 1: Ensure Proper Initialization**
Add this to analytics.js (if missing):
```javascript
// Add at the end before the IIFE
if (typeof window.AssignmentAnalytics === 'undefined') {
    console.error('AssignmentAnalytics not loaded properly');
}
```

### **Fix 2: Force Module Registration**
Add this to dashboard.js:
```javascript
// Add after boot() function
window.AssignmentAnalytics = AssignmentAnalytics;
```

### **Fix 3: Manual Initialization**
Open browser console and run:
```javascript
// Force initialization
AssignmentAnalytics.init();
```

---

## 🎯 **Verification Steps**

### **After Fixes, Test These:**

1. **API Test**: `frontend/test-analytics.html` should show ✅
2. **Console Clean**: No red errors in browser console
3. **Module Visible**: Assignment analytics section appears in dashboard
4. **Data Loading**: Student cards and chart populate with real data
5. **Controls Working**: Time period, sort, search all function properly

### **Expected Working State:**
```
✅ API Test: API Working: 10 students found
✅ Module Test: Analytics Module Loaded Successfully
✅ Console: No errors
✅ Dashboard: Assignment Submission Behavior section visible
✅ Data: Student cards showing with meaningful patterns
✅ Controls: Time period, sort, search all working
```

---

## 🚀 **Production Deployment**

### **Pre-Deployment Checklist:**
- [ ] All tests pass in `test-analytics.html`
- [ ] No console errors in main dashboard
- [ ] Assignment analytics section appears
- [ ] Student cards populate with data
- [ ] Professional controls are functional
- [ ] Export functionality works
- [ ] Real-time updates every 15 seconds

### **Deployment Steps:**
1. **Fix any issues** found in debugging
2. **Test thoroughly** in browser
3. **Deploy to production**
4. **Monitor performance** in production environment

---

## 🎓 **Support Information**

If issues persist after following this guide:

1. **Check Browser Compatibility**: Test in Chrome/Firefox/Edge
2. **Verify Backend Status**: Ensure server is running on port 5000
3. **Database Verification**: Confirm assignment data exists
4. **Network Inspection**: Check for CORS or connectivity issues

---

## 🔧 **Final Troubleshooting**

**If still not working, try this minimal approach:**

1. **Simplify analytics.js** to basic version
2. **Test API directly** in browser console
3. **Add console logging** to track initialization
4. **Check script loading order** in index.html

**The goal is to get the assignment analytics module loading and functional first, then enhance with professional features.**

---

**🎯 Follow this guide systematically to identify and fix the root cause of the integration issue.**
