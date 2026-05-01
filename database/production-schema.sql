-- =====================================================
-- Campus Nexus Production Database Schema
-- =====================================================
-- Database: campus_nexus
-- Purpose: Real-time campus analytics and dashboard integration
-- Version: 1.0 Production
-- =====================================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS campus_nexus 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE campus_nexus;

-- =====================================================
-- Drop existing tables for clean setup (comment out in production)
-- =====================================================
-- DROP TABLE IF EXISTS student_location;
-- DROP TABLE IF EXISTS activity_log;
-- DROP TABLE IF EXISTS courses;
-- DROP TABLE IF EXISTS buildings;
-- DROP TABLE IF EXISTS students;

-- =====================================================
-- 1. STUDENTS TABLE
-- =====================================================
CREATE TABLE students (
    student_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester TINYINT NOT NULL CHECK (semester BETWEEN 1 AND 8),
    cgpa DECIMAL(3,2) NOT NULL CHECK (cgpa BETWEEN 0.00 AND 10.00),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_department (department),
    INDEX idx_semester (semester),
    INDEX idx_cgpa (cgpa),
    INDEX idx_name (name),
    
    -- Full-text search for name
    FULLTEXT INDEX ft_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 2. BUILDINGS TABLE
-- =====================================================
CREATE TABLE buildings (
    building_id INT AUTO_INCREMENT PRIMARY KEY,
    building_name VARCHAR(100) NOT NULL UNIQUE,
    capacity INT NOT NULL CHECK (capacity > 0),
    department VARCHAR(50) NOT NULL,
    building_type ENUM('Academic', 'Administrative', 'Laboratory', 'Library', 'Cafeteria', 'Sports', 'Hostel') NOT NULL,
    floor_count TINYINT DEFAULT 1 CHECK (floor_count > 0),
    location_x DECIMAL(8,2), -- For campus map coordinates
    location_y DECIMAL(8,2), -- For campus map coordinates
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_department (department),
    INDEX idx_building_type (building_type),
    INDEX idx_capacity (capacity),
    
    -- Full-text search for building name
    FULLTEXT INDEX ft_building_name (building_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 3. COURSES TABLE
-- =====================================================
CREATE TABLE courses (
    course_id VARCHAR(10) PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    faculty VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    credits TINYINT NOT NULL CHECK (credits BETWEEN 1 AND 6),
    semester_offered TINYINT CHECK (semester_offered BETWEEN 1 AND 8),
    course_type ENUM('Core', 'Elective', 'Lab', 'Project') NOT NULL,
    max_students INT DEFAULT 60 CHECK (max_students > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    FOREIGN KEY (department) REFERENCES buildings(department) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Indexes for performance
    INDEX idx_faculty (faculty),
    INDEX idx_department (department),
    INDEX idx_semester_offered (semester_offered),
    INDEX idx_course_type (course_type),
    
    -- Full-text search
    FULLTEXT INDEX ft_course_name (course_name),
    FULLTEXT INDEX ft_faculty (faculty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 4. ACTIVITY_LOG TABLE
-- =====================================================
CREATE TABLE activity_log (
    activity_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL,
    building_id INT NOT NULL,
    activity_type ENUM('entry', 'exit', 'assignment_submit', 'class_attendance', 'lab_usage', 'library_visit', 'cafeteria_visit', 'sports_activity', 'study_session', 'other') NOT NULL,
    description TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP NULL, -- For assignment submissions
    duration_minutes INT NULL, -- For activities with duration
    course_id VARCHAR(10) NULL, -- Link to course if applicable
    
    -- Foreign key constraints
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE SET NULL ON UPDATE CASCADE,
    
    -- Indexes for performance (critical for analytics queries)
    INDEX idx_student_id (student_id),
    INDEX idx_building_id (building_id),
    INDEX idx_activity_type (activity_type),
    INDEX idx_timestamp (timestamp),
    INDEX idx_due_date (due_date),
    INDEX idx_course_id (course_id),
    
    -- Composite indexes for common query patterns
    INDEX idx_student_activity (student_id, activity_type, timestamp),
    INDEX idx_building_activity (building_id, activity_type, timestamp),
    INDEX idx_activity_timestamp (activity_type, timestamp),
    INDEX idx_student_timestamp (student_id, timestamp),
    
    -- Partitioning for large datasets (optional for production)
    -- PARTITION BY RANGE (UNIX_TIMESTAMP(timestamp)) (
    --     PARTITION p_current VALUES LESS THAN (UNIX_TIMESTAMP('2024-12-31')),
    --     PARTITION p_2025 VALUES LESS THAN (UNIX_TIMESTAMP('2026-01-01')),
    --     PARTITION p_future VALUES LESS THAN MAXVALUE
    -- )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 5. STUDENT_LOCATION TABLE
-- =====================================================
CREATE TABLE student_location (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL,
    building_id INT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    session_type ENUM('study', 'class', 'lab', 'library', 'cafeteria', 'sports', 'other') DEFAULT 'study',
    
    -- Foreign key constraints
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (building_id) REFERENCES buildings(building_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Indexes for performance
    INDEX idx_student_id (student_id),
    INDEX idx_building_id (building_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_is_active (is_active),
    INDEX idx_session_type (session_type),
    
    -- Composite indexes for location tracking
    INDEX idx_student_active (student_id, is_active, timestamp),
    INDEX idx_building_active (building_id, is_active, timestamp),
    INDEX idx_active_timestamp (is_active, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- VIEWS FOR ANALYTICS (Optimized for Performance)
-- =====================================================

-- View for student summary statistics
CREATE VIEW student_summary AS
SELECT 
    s.student_id,
    s.name,
    s.department,
    s.semester,
    s.cgpa,
    COUNT(DISTINCT al.activity_id) as total_activities,
    COUNT(DISTINCT CASE WHEN al.activity_type = 'assignment_submit' THEN al.activity_id END) as assignment_count,
    COUNT(DISTINCT CASE WHEN al.activity_type = 'class_attendance' THEN al.activity_id END) as attendance_count,
    MAX(al.timestamp) as last_activity,
    CASE 
        WHEN COUNT(DISTINCT CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN al.activity_id END) > 0
        AND COUNT(DISTINCT CASE WHEN al.activity_type = 'assignment_submit' THEN al.activity_id END) > 0 THEN
        ROUND(
            (COUNT(DISTINCT CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN al.activity_id END) * 100.0) / 
            COUNT(DISTINCT CASE WHEN al.activity_type = 'assignment_submit' THEN al.activity_id END), 1
        )
        ELSE 0
    END as early_submission_rate
FROM students s
LEFT JOIN activity_log al ON s.student_id = al.student_id
GROUP BY s.student_id, s.name, s.department, s.semester, s.cgpa;

-- View for building utilization
CREATE VIEW building_utilization AS
SELECT 
    b.building_id,
    b.building_name,
    b.department,
    b.capacity,
    COUNT(DISTINCT al.student_id) as unique_students_today,
    COUNT(DISTINCT al.student_id) as unique_students_week,
    COUNT(al.activity_id) as total_activities_today,
    COUNT(DISTINCT CASE WHEN al.activity_type = 'class_attendance' THEN al.activity_id END) as class_sessions_today,
    COUNT(DISTINCT CASE WHEN al.activity_type = 'lab_usage' THEN al.activity_id END) as lab_sessions_today,
    ROUND(COUNT(al.activity_id) * 100.0 / b.capacity, 2) as utilization_rate_today
FROM buildings b
LEFT JOIN activity_log al ON b.building_id = al.building_id 
    AND DATE(al.timestamp) = CURDATE()
GROUP BY b.building_id, b.building_name, b.department, b.capacity;

-- =====================================================
-- STORED PROCEDURES FOR COMMON ANALYTICS
-- =====================================================

DELIMITER //

-- Procedure for assignment behavior analytics
CREATE PROCEDURE GetAssignmentBehaviorAnalytics()
BEGIN
    SELECT 
        s.student_id,
        s.name,
        s.department,
        s.cgpa,
        COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END) as total_submissions,
        COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) as early_submissions,
        ROUND(
            COUNT(CASE WHEN al.activity_type = 'assignment_submit' AND al.timestamp < al.due_date THEN 1 END) * 100.0 / 
            NULLIF(COUNT(CASE WHEN al.activity_type = 'assignment_submit' THEN 1 END), 0), 1
        ) as early_rate_percentage,
        AVG(CASE WHEN al.activity_type = 'assignment_submit' 
            AND al.due_date IS NOT NULL 
            THEN TIMESTAMPDIFF(HOUR, al.timestamp, al.due_date) 
            END) as avg_hours_before_deadline
    FROM students s
    LEFT JOIN activity_log al ON s.student_id = al.student_id
    GROUP BY s.student_id, s.name, s.department, s.cgpa
    ORDER BY s.name;
END //

-- Procedure for real-time building occupancy
CREATE PROCEDURE GetBuildingOccupancy(IN time_window_minutes INT)
BEGIN
    SELECT 
        b.building_id,
        b.building_name,
        b.capacity,
        COUNT(DISTINCT sl.student_id) as current_occupancy,
        ROUND(COUNT(DISTINCT sl.student_id) * 100.0 / b.capacity, 2) as occupancy_rate,
        b.building_type
    FROM buildings b
    LEFT JOIN student_location sl ON b.building_id = sl.building_id 
        AND sl.is_active = TRUE 
        AND sl.timestamp >= DATE_SUB(NOW(), INTERVAL time_window_minutes MINUTE)
    GROUP BY b.building_id, b.building_name, b.capacity, b.building_type
    ORDER BY occupancy_rate DESC;
END //

-- Procedure for student activity trends
CREATE PROCEDURE GetStudentActivityTrends(IN student_id_param VARCHAR(20), IN days_back INT)
BEGIN
    SELECT 
        DATE(al.timestamp) as activity_date,
        COUNT(*) as daily_activities,
        COUNT(DISTINCT al.building_id) as buildings_visited,
        COUNT(DISTINCT al.activity_type) as activity_types,
        GROUP_CONCAT(DISTINCT al.activity_type ORDER BY al.activity_type) as activity_list
    FROM activity_log al
    WHERE al.student_id = student_id_param
        AND al.timestamp >= DATE_SUB(CURDATE(), INTERVAL days_back DAY)
    GROUP BY DATE(al.timestamp)
    ORDER BY activity_date DESC;
END //

DELIMITER ;

-- =====================================================
-- TRIGGERS FOR DATA CONSISTENCY
-- =====================================================

DELIMITER //

-- Trigger to update student location when activity is recorded
CREATE TRIGGER after_activity_log_insert
AFTER INSERT ON activity_log
FOR EACH ROW
BEGIN
    -- Deactivate previous location for this student
    UPDATE student_location 
    SET is_active = FALSE 
    WHERE student_id = NEW.student_id AND is_active = TRUE;
    
    -- Insert new location if it's an entry or relevant activity
    IF NEW.activity_type IN ('entry', 'class_attendance', 'lab_usage', 'study_session') THEN
        INSERT INTO student_location (student_id, building_id, is_active, session_type)
        VALUES (NEW.student_id, NEW.building_id, TRUE, 
                CASE NEW.activity_type 
                    WHEN 'class_attendance' THEN 'class'
                    WHEN 'lab_usage' THEN 'lab'
                    WHEN 'study_session' THEN 'study'
                    ELSE 'other'
                END);
    END IF;
END //

-- Trigger to maintain student location on exit
CREATE TRIGGER after_activity_exit
AFTER INSERT ON activity_log
FOR EACH ROW
BEGIN
    -- Deactivate location when student exits
    IF NEW.activity_type = 'exit' THEN
        UPDATE student_location 
        SET is_active = FALSE 
        WHERE student_id = NEW.student_id AND is_active = TRUE;
    END IF;
END //

DELIMITER ;

-- =====================================================
-- SAMPLE DATA INSERTION (Production Ready)
-- =====================================================

-- Insert sample buildings
INSERT INTO buildings (building_name, capacity, department, building_type, floor_count, location_x, location_y) VALUES
('Engineering Block', 500, 'Computer Science', 'Academic', 4, 420.00, 80.00),
('Library', 300, 'General', 'Library', 3, 140.00, 80.00),
('Lab Complex', 200, 'Computer Science', 'Laboratory', 2, 480.00, 220.00),
('Cafeteria', 150, 'General', 'Cafeteria', 1, 300.00, 200.00),
('Admin Block', 100, 'Administration', 'Administrative', 2, 110.00, 220.00),
('Sports Complex', 250, 'Physical Education', 'Sports', 1, 600.00, 150.00),
('Hostel Block A', 400, 'Student Affairs', 'Hostel', 5, 200.00, 350.00);

-- Insert sample courses
INSERT INTO courses (course_id, course_name, faculty, department, credits, semester_offered, course_type, max_students) VALUES
('CS101', 'Data Structures', 'Dr. Smith', 'Computer Science', 4, 3, 'Core', 60),
('CS102', 'Algorithms', 'Dr. Johnson', 'Computer Science', 4, 4, 'Core', 60),
('CS201', 'Database Systems', 'Dr. Williams', 'Computer Science', 3, 5, 'Core', 50),
('CS202', 'Web Development', 'Dr. Brown', 'Computer Science', 3, 5, 'Elective', 40),
('CS301', 'Machine Learning', 'Dr. Davis', 'Computer Science', 4, 7, 'Elective', 35);

-- Insert sample students
INSERT INTO students (student_id, name, department, semester, cgpa, email, phone) VALUES
('CS2024001', 'Rahul Sharma', 'Computer Science', 3, 8.5, 'rahul.sharma@campus.edu', '9876543210'),
('CS2024002', 'Priya Nair', 'Computer Science', 3, 7.8, 'priya.nair@campus.edu', '9876543211'),
('CS2024003', 'Arjun Mehta', 'Computer Science', 3, 6.9, 'arjun.mehta@campus.edu', '9876543212'),
('CS2024004', 'Neha Kapoor', 'Computer Science', 3, 9.2, 'neha.kapoor@campus.edu', '9876543213'),
('CS2024005', 'Kabir Verma', 'Computer Science', 3, 7.5, 'kabir.verma@campus.edu', '9876543214'),
('CS2024006', 'Anjali Patel', 'Computer Science', 3, 8.1, 'anjali.patel@campus.edu', '9876543215'),
('CS2024007', 'Vikram Singh', 'Computer Science', 3, 7.3, 'vikram.singh@campus.edu', '9876543216'),
('CS2024008', 'Meera Iyer', 'Computer Science', 3, 8.8, 'meera.iyer@campus.edu', '9876543217'),
('CS2024009', 'Karan Kapoor', 'Computer Science', 3, 7.6, 'karan.kapoor@campus.edu', '9876543218'),
('CS2024010', 'Sneha Reddy', 'Computer Science', 3, 9.5, 'sneha.reddy@campus.edu', '9876543219');

-- =====================================================
-- PERFORMANCE OPTIMIZATION
-- =====================================================

-- Set up query cache for analytics
SET GLOBAL query_cache_size = 268435456; -- 256MB
SET GLOBAL query_cache_type = ON;

-- Optimize InnoDB settings for production
SET GLOBAL innodb_buffer_pool_size = 1073741824; -- 1GB
SET GLOBAL innodb_log_file_size = 268435456; -- 256MB
SET GLOBAL innodb_flush_log_at_trx_commit = 2;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

SELECT 'Campus Nexus Production Database Setup Complete!' as status,
       COUNT(*) as total_tables_created
FROM information_schema.tables 
WHERE table_schema = 'campus_nexus';

SELECT 'Sample Data Inserted' as status,
       (SELECT COUNT(*) FROM students) as students,
       (SELECT COUNT(*) FROM buildings) as buildings,
       (SELECT COUNT(*) FROM courses) as courses;
