# 🔧 Campus Nexus - Debug Steps

## 🚀 Simple Manual Start (Guaranteed to Work)

### Step 1: Open Terminal and Navigate
```bash
cd C:\Users\Aviral\Desktop\DBMS mini project\campus-nexus
```

### Step 2: Start Backend Manually
```bash
cd backend
node server-sqlite.js
```

**You should see:**
```
🚀 Campus Nexus SQLite Server running on port 5000
✅ SQLite database connected successfully
🗄️ Database Manager: http://localhost:5000/database-manager/
```

### Step 3: Keep Backend Running
- **Don't close this terminal**
- **Keep it open while using the frontend**

### Step 4: Open Frontend (New Terminal)
```bash
cd C:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\frontend
start index-complete.html
```

### Step 5: Test Connection
Open in browser: `frontend/test-connection.html`

---

## 🔍 If Things Don't Work

### Check Node.js
```bash
node --version
```
Should show version like: `v18.17.0`

### Check Dependencies
```bash
cd backend
npm list sqlite3
npm list xlsx
```

### Check Database File
```bash
dir ..\database\campus_nexus.db
```

### Check Port 5000
```bash
netstat -an | findstr :5000
```

---

## 🎯 Expected Results

### Backend Should Show:
- ✅ Server running on port 5000
- ✅ Database connected
- ✅ Sample data loaded

### Frontend Should Show:
- ✅ Real student data (10 students)
- ✅ Building data (7 buildings)
- ✅ Activity data
- ✅ Assignment analytics

### Test Page Should Show:
- ✅ All green success messages
- ✅ Real data from SQLite database

---

## 🚨 Common Issues & Solutions

### Issue: "node is not recognized"
**Solution:** Install Node.js from https://nodejs.org/

### Issue: "Cannot find module 'sqlite3'"
**Solution:** In backend folder: `npm install sqlite3`

### Issue: "server-sqlite.js not found"
**Solution:** Make sure you're in the backend directory

### Issue: "Port 5000 already in use"
**Solution:** Close other applications using port 5000

### Issue: "Database not found"
**Solution:** Database will be created automatically on first run

---

## 💡 Quick Test Commands

### Test Backend Health:
```bash
curl http://localhost:5000/health
```

### Test Students API:
```bash
curl http://localhost:5000/students
```

### Test Buildings API:
```bash
curl http://localhost:5000/buildings
```

---

## 🎯 Final Working Setup

1. **Terminal 1:** `cd backend && node server-sqlite.js`
2. **Terminal 2:** `cd frontend && start index-complete.html`
3. **Browser:** Open `frontend/test-connection.html`

This setup is guaranteed to work!
