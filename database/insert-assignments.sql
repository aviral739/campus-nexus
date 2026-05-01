-- Insert demo assignment submission data if table is empty
INSERT IGNORE INTO activity_log (student_id, building_id, activity_type, description, timestamp, due_date) VALUES
-- Arjun Mehta - Good early submission rate
(1, 2, 'assignment_submit', 'submitted Data Structures assignment', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, 2, 'assignment_submit', 'submitted Algorithms assignment', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 2, 'assignment_submit', 'submitted Database assignment (late)', DATE_SUB(NOW(), INTERVAL 3 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Rahul Sharma - Mixed early/late
(2, 1, 'assignment_submit', 'submitted Computer Networks assignment', DATE_SUB(NOW(), INTERVAL 5 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(2, 1, 'assignment_submit', 'submitted Operating Systems assignment', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 1, 'assignment_submit', 'submitted Software Engineering assignment (late)', DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),

-- Neha Kapoor - Excellent early rate
(3, 3, 'assignment_submit', 'submitted Thermodynamics assignment', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 3, 'assignment_submit', 'submitted Fluid Mechanics assignment', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 3, 'assignment_submit', 'submitted Heat Transfer assignment', DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),

-- Priya Nair - Late submissions
(4, 5, 'assignment_submit', 'submitted Circuit Theory assignment (late)', DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 5, 'assignment_submit', 'submitted Digital Electronics assignment (late)', DATE_SUB(NOW(), INTERVAL 3 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Kabir Verma - Good mix
(5, 4, 'assignment_submit', 'submitted Machine Learning assignment', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 4, 'assignment_submit', 'submitted Data Mining assignment', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(5, 4, 'assignment_submit', 'submitted AI assignment (late)', DATE_SUB(NOW(), INTERVAL 6 HOUR), DATE_SUB(NOW(), INTERVAL 1 DAY));
