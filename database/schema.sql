-- MySQL database schema for Campus Nexus

-- Create database if it does not exist
CREATE DATABASE IF NOT EXISTS campus_nexus;
USE campus_nexus;

-- Create students table if it does not exist
CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    department VARCHAR(100),
    semester INT,
    cgpa DECIMAL(3,2)
);

-- Create buildings table if it does not exist
CREATE TABLE IF NOT EXISTS buildings (
    building_id INT AUTO_INCREMENT PRIMARY KEY,
    building_name VARCHAR(100),
    capacity INT,
    department VARCHAR(100)
);

-- Create activity_log table if it does not exist
CREATE TABLE IF NOT EXISTS activity_log (
    activity_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    building_id INT,
    activity_type VARCHAR(100),
    description TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    due_date DATETIME,
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (building_id) REFERENCES buildings(building_id)
);

-- Create student_location table if it does not exist
CREATE TABLE IF NOT EXISTS student_location (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    building_id INT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (building_id) REFERENCES buildings(building_id)
);

-- Insert demo student data if table is empty
INSERT IGNORE INTO students (name, department, semester, cgpa) VALUES
('Arjun Mehta','Computer Science',4,8.2),
('Rahul Sharma','Electronics',3,7.6),
('Neha Kapoor','Mechanical',2,8.5),
('Priya Nair','Electrical',1,8.0),
('Kabir Verma','Data Science',5,7.9);

-- Insert demo building data if table is empty
INSERT IGNORE INTO buildings (building_name, capacity, department) VALUES
('Engineering Block',500,'Engineering'),
('Library',200,'Academic'),
('Lab Complex',150,'Science'),
('Cafeteria',300,'General'),
('Admin Block',100,'Administration');
