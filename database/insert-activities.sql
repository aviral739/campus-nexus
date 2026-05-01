-- Insert demo activity data if table is empty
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
