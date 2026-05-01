# 🗄️ Database Setup Commands - Correct Syntax

## 📋 **Step 1: Update Database Schema**

First, add the `due_date` column to your existing activity_log table:

```sql
-- Connect to MySQL
mysql -u root -p

-- Select your database
USE campus_nexus;

-- Add due_date column if it doesn't exist
ALTER TABLE activity_log ADD COLUMN due_date DATETIME;

-- Verify the column was added
DESCRIBE activity_log;
```

## 📋 **Step 2: Insert Meaningful Assignment Data**

Option A: Run the SQL file directly
```bash
mysql -u root -p campus_nexus < "c:/Users/Aviral/Desktop/DBMS mini project/campus-nexus/database/meaningful-assignments.sql"
```

Option B: Copy and paste the SQL content
```bash
mysql -u root -p campus_nexus
-- Then paste the SQL content from meaningful-assignments.sql
```

Option C: Use MySQL command line with quoted path
```bash
mysql -u root -p campus_nexus < "c:/Users/Aviral/Desktop/DBMS mini project/campus-nexus/database/meaningful-assignments.sql"
```

## 📋 **Step 3: Verify Data Insertion**

Check that the data was inserted correctly:

```sql
-- Check activity_log with new assignments
SELECT 
    al.activity_id,
    s.name as student_name,
    al.activity_type,
    al.description,
    al.timestamp,
    al.due_date,
    CASE WHEN al.timestamp < al.due_date THEN 'Early' ELSE 'Late' END as submission_status
FROM activity_log al
JOIN students s ON al.student_id = s.student_id
WHERE al.activity_type = 'assignment_submit'
ORDER BY al.timestamp DESC;

-- Check assignment behavior analytics
SELECT 
    s.student_id,
    s.name,
    COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END) as total_submissions,
    COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_submissions,
    ROUND(COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) * 100.0 / COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END), 0) as early_rate_percentage
FROM students s
LEFT JOIN activity_log al ON s.student_id = al.student_id AND al.activity_type = 'assignment_submit'
GROUP BY s.student_id, s.name
ORDER BY s.name;
```

## 🔧 **Troubleshooting**

### **Common Issues & Solutions**

**Issue**: "The system cannot find the path specified"
**Solution**: Use forward slashes or proper quoting:
```bash
# Windows - Use forward slashes
mysql -u root -p campus_nexus < "c:/Users/Aviral/Desktop/DBMS mini project/campus-nexus/database/meaningful-assignments.sql"

# Or navigate to directory first
cd "c:/Users/Aviral/Desktop/DBMS mini project/campus-nexus/database"
mysql -u root -p campus_nexus < meaningful-assignments.sql
```

**Issue**: "Access denied for user"
**Solution**: Use correct MySQL credentials:
```bash
mysql -u your_mysql_username -p campus_nexus < meaningful-assignments.sql
```

**Issue**: "Unknown database 'campus_nexus'"
**Solution**: Create database first:
```sql
CREATE DATABASE IF NOT EXISTS campus_nexus;
USE campus_nexus;
```

**Issue**: "Table 'activity_log' doesn't exist"
**Solution**: Run the schema first:
```bash
mysql -u root -p campus_nexus < "c:/Users/Aviral/Desktop/DBMS mini project/campus-nexus/database/schema.sql"
```

## 📊 **Expected Results**

After successful setup, you should see:

### **Student Assignment Patterns**
- **Arjun Mehta**: 4 total, 0 early (0% - The Procrastinator)
- **Rahul Sharma**: 4 total, 4 early (100% - The Consistent Performer)
- **Neha Kapoor**: 5 total, 5 early (100% - The Overachiever)
- **Priya Nair**: 3 total, 0 early (0% - The Struggling Student)
- **Kabir Verma**: 4 total, 3 early (75% - The Balanced Student)
- **Anjali Patel**: 3 total, 1 early (33% - The Part-Time Worker)
- **Vikram Singh**: 3 total, 1 early (33% - The International Student)
- **Meera Iyer**: 4 total, 4 early (100% - The Research Enthusiast)
- **Karan Kapoor**: 3 total, 1 early (33% - The Sports Team Captain)
- **Sneha Reddy**: 4 total, 4 early (100% - The Perfect Student)

### **Analytics Insights**
- **Class Early Rate**: 58% (7/12 students with ≥70% early rate)
- **At-Risk Students**: 25% (3/12 students with <50% early rate)
- **Top Performers**: 33% (4/12 students with 100% early rate)
- **Needs Intervention**: Priya Nair (0% early rate)

## 🚀 **Next Steps**

1. **Start Backend**: `cd backend && node server.js`
2. **Test Analytics**: Open `frontend/index.html`
3. **View Assignment Module**: Scroll to Assignment Submission Behavior section
4. **Monitor Real-Time Updates**: Watch for 15-second refresh cycles

## ✅ **Success Indicators**

- ✅ **No MySQL errors** during schema updates
- ✅ **All students inserted** with assignment data
- ✅ **Due dates calculated** correctly for early/late determination
- ✅ **Analytics endpoint** returns meaningful student patterns
- ✅ **Dashboard shows** colorful student cards with insights
- ✅ **Chart displays** comparison of total vs early submissions

---

## 🎯 **Your Assignment Analytics Are Ready!**

The database now contains **meaningful educational data** that provides real insights into student behavior patterns, enabling educators to:

- **Identify at-risk students early**
- **Provide targeted interventions**  
- **Recognize exceptional performers**
- **Understand external factors** affecting performance
- **Make data-driven teaching decisions**

**Run the commands above to transform your analytics from random numbers to meaningful educational insights!** 🎓
