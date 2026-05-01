# 🚀 Campus Nexus - Quick Setup Guide

## ⚡ **Quick Start**

Follow these steps to get your Campus Nexus dashboard running with real data.

---

## 📋 **Step 1: Database Setup**

Run this SQL command to add sample activity data:

```sql
-- Run this in your MySQL terminal
USE campus_nexus;

-- Insert demo activities
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp) VALUES
(1, 2, 'study', 'started studying in library', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(2, 5, 'enter', 'entered admin block', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
(3, 3, 'lab', 'started lab session', DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
(1, 2, 'study', 'continuing studies', DATE_SUB(NOW(), INTERVAL 15 MINUTE)),
(4, 1, 'enter', 'entered engineering block', DATE_SUB(NOW(), INTERVAL 10 MINUTE)),
(5, 4, 'break', 'taking break in cafeteria', DATE_SUB(NOW(), INTERVAL 5 MINUTE)),
(2, 2, 'study', 'joined study group', DATE_SUB(NOW(), INTERVAL 3 MINUTE)),
(3, 3, 'lab', 'completing experiment', DATE_SUB(NOW(), INTERVAL 2 MINUTE)),
(1, 4, 'meal', 'having lunch', DATE_SUB(NOW(), INTERVAL 1 MINUTE)),
(4, 1, 'class', 'attending lecture', NOW());
```

**Or run the SQL file directly:**
```bash
mysql -u your_username -p campus_nexus < database/insert-activities.sql
```

---

## 🖥️ **Step 2: Start Backend**

```bash
cd backend
node server.js
```

You should see:
```
Campus Nexus server running on port 5000
Starting campus activity simulator...
MySQL connected successfully to campus_nexus
```

---

## 🌐 **Step 3: Test Connection**

Open `test-connection.html` in your browser to verify all endpoints work.

Expected result: ✅ All endpoints working!

---

## 📊 **Step 4: Launch Dashboard**

Open `frontend/index.html` in your browser.

You should see:
- ✅ Real student counts from database
- ✅ Actual building data
- ✅ Live activity feed
- ✅ Interactive campus map
- ✅ Analytics charts

---

## 🔄 **What Happens Next**

1. **Real-Time Updates**: Dashboard refreshes every 15 seconds
2. **New Activities**: Map highlights buildings with particle effects
3. **Live Statistics**: Numbers update with smooth animations
4. **Analytics**: Charts show real data trends

---

## 🛠️ **Troubleshooting**

### **"Table doesn't exist" Error**
```bash
# Run the database setup first
mysql -u your_username -p < database/schema.sql
mysql -u your_username -p < database/insert-activities.sql
```

### **CORS Errors**
The backend already has CORS enabled. If you still get errors, check:
- Backend is running on port 5000
- Frontend is accessing `http://localhost:5000`

### **No Data Showing**
1. Check database has data: `SELECT COUNT(*) FROM activity_log;`
2. Verify backend endpoints work: Open `test-connection.html`
3. Check browser console for JavaScript errors

### **Activities Not Updating**
- Make sure the simulator is running (it starts automatically)
- Check new activities are being inserted into database
- Refresh the dashboard page

---

## 🎯 **Success Indicators**

✅ **Backend**: Running on port 5000 without errors  
✅ **Database**: Contains students, buildings, and activities  
✅ **API Test**: All endpoints return data  
✅ **Dashboard**: Shows real data with animations  
✅ **Map**: Highlights buildings when activities occur  
✅ **Feed**: Displays live activity stream  

---

## 🚀 **You're Ready!**

Your Campus Nexus dashboard is now displaying **real data** from your database with all the beautiful animations and interactions we built!

**Open `frontend/index.html` to see your live campus monitoring system!** 🎉
