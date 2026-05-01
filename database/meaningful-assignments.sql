-- Meaningful Assignment Submission Behavior Data
-- Tells a story about different student patterns and behaviors
-- Each student represents a common academic profile

-- Arjun Mehta - The Procrastinator (submits late but completes everything)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(1, 2, 'assignment_submit', 'submitted Data Structures assignment (last minute)', DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 2, 'assignment_submit', 'submitted Algorithms assignment (late)', DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(1, 2, 'assignment_submit', 'submitted Database assignment (very late)', DATE_SUB(NOW(), INTERVAL 30 MINUTE), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, 2, 'assignment_submit', 'submitted Operating Systems assignment (late)', DATE_SUB(NOW(), INTERVAL 4 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),

-- Rahul Sharma - The Consistent Performer (always early, high quality)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(2, 1, 'assignment_submit', 'submitted Computer Networks assignment (early)', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(2, 1, 'assignment_submit', 'submitted Software Engineering project (early)', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 1, 'assignment_submit', 'submitted Operating Systems assignment (early)', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 1, 'assignment_submit', 'submitted Compiler Design assignment (early)', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),

-- Neha Kapoor - The Overachiever (extra work, always early)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(3, 3, 'assignment_submit', 'submitted Thermodynamics assignment with bonus problems (early)', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, 3, 'assignment_submit', 'submitted Fluid Mechanics project with research (early)', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 3, 'assignment_submit', 'submitted Heat Transfer lab report (very early)', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(3, 3, 'assignment_submit', 'submitted Advanced Mechanics assignment (early)', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 3, 'assignment_submit', 'submitted Engineering Mathematics assignment (early)', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),

-- Priya Nair - The Struggling Student (late, incomplete work)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(4, 5, 'assignment_submit', 'submitted Circuit Theory assignment (incomplete, late)', DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 5, 'assignment_submit', 'submitted Digital Electronics lab (partial, very late)', DATE_SUB(NOW(), INTERVAL 6 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(4, 5, 'assignment_submit', 'submitted Microprocessors assignment (incomplete, late)', DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),

-- Kabir Verma - The Balanced Student (good time management, steady performance)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(5, 4, 'assignment_submit', 'submitted Machine Learning assignment (on time)', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 4, 'assignment_submit', 'submitted Data Mining project (on time)', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(5, 4, 'assignment_submit', 'submitted AI algorithms assignment (early)', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(5, 4, 'assignment_submit', 'submitted Neural Networks assignment (on time)', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),

-- Add more diverse student profiles for richer analytics

-- Anjali Patel - The Part-Time Worker (manages time, sometimes late due to work)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(6, 2, 'assignment_submit', 'submitted Web Development assignment (late due to work)', DATE_SUB(NOW(), INTERVAL 12 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(6, 2, 'assignment_submit', 'submitted Database project (on time)', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(6, 2, 'assignment_submit', 'submitted Mobile App assignment (late)', DATE_SUB(NOW(), INTERVAL 8 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Vikram Singh - The International Student (language barriers, sometimes late)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(7, 1, 'assignment_submit', 'submitted English Communication assignment (late)', DATE_SUB(NOW(), INTERVAL 4 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(7, 1, 'assignment_submit', 'submitted Technical Writing assignment (on time)', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(7, 1, 'assignment_submit', 'submitted Engineering Ethics assignment (late)', DATE_SUB(NOW(), INTERVAL 6 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Meera Iyer - The Research Enthusiast (excellent work, always early)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(8, 3, 'assignment_submit', 'submitted Research Methodology assignment (very early)', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(8, 3, 'assignment_submit', 'submitted Scientific Computing project (early)', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(8, 3, 'assignment_submit', 'submitted Engineering Statistics assignment (early)', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(8, 3, 'assignment_submit', 'submitted Advanced Thermodynamics research (very early)', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),

-- Karan Kapoor - The Sports Team Captain (busy schedule, time management challenges)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(9, 4, 'assignment_submit', 'submitted Game Theory assignment (late due to tournament)', DATE_SUB(NOW(), INTERVAL 10 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(9, 4, 'assignment_submit', 'submitted Computer Graphics project (on time)', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(9, 4, 'assignment_submit', 'submitted AI Ethics assignment (late due to practice)', DATE_SUB(NOW(), INTERVAL 8 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Sneha Reddy - The Perfect Student (100% early, high quality)
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
(10, 2, 'assignment_submit', 'submitted Distributed Systems assignment (very early)', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(10, 2, 'assignment_submit', 'submitted Cloud Computing project (early)', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(10, 2, 'assignment_submit', 'submitted Blockchain assignment (very early)', DATE_SUB(NOW(), INTERVAL 6 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(10, 2, 'assignment_submit', 'submitted Cybersecurity research (early)', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(10, 2, 'assignment_submit', 'submitted IoT Systems assignment (very early)', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY));
