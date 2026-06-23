/*
# Seed colleges and opportunities (idempotent)

Colleges: curated list of Nepali + international target institutions with a
difficulty score (20-100) controlling the readiness bar slope.

Opportunities: real recurring extracurriculars across Nepal in all 8
categories. Each row includes eligibility, application requirements,
preparation steps, benefits/skills, resources, source URL, district, cost,
and deadline. external_id enables idempotent upsert.
*/

-- ===== colleges =====
INSERT INTO colleges (name, country, difficulty, qs_rank, focus, location) VALUES
('Tribhuvan University (TU)', 'Nepal', 45, NULL, 'Comprehensive', 'Kirtipur'),
('Institute of Engineering, Pulchowk Campus', 'Nepal', 78, NULL, 'Engineering', 'Lalitpur'),
('Institute of Engineering, Thapathali Campus', 'Nepal', 60, NULL, 'Engineering', 'Kathmandu'),
('Institute of Medicine (IOM), Maharajgunj', 'Nepal', 82, NULL, 'Medicine', 'Kathmandu'),
('Kathmandu University (KU)', 'Nepal', 62, NULL, 'Comprehensive', 'Dhulikhel'),
('National College (Nepal)', 'Nepal', 40, NULL, 'Liberal Arts', 'Kathmandu'),
('St. Xavier''s College, Maitighar', 'Nepal', 70, NULL, 'Science/Management', 'Kathmandu'),
('Budhanilkantha School', 'Nepal', 68, NULL, 'Secondary', 'Kathmandu'),
('Lincoln School', 'Nepal', 65, NULL, 'International', 'Kathmandu'),
('National Medical College (NMC)', 'Nepal', 80, NULL, 'Medicine', 'Birgunj'),
('Purbanchal University', 'Nepal', 38, NULL, 'Comprehensive', 'Biratnagar'),
('Pokhara University', 'Nepal', 42, NULL, 'Comprehensive', 'Pokhara'),
('Far-Western University', 'Nepal', 30, NULL, 'Comprehensive', 'Kanchanpur'),
('Massachusetts Institute of Technology (MIT)', 'USA', 100, 1, 'Comprehensive STEM', 'Cambridge, MA'),
('Stanford University', 'USA', 99, 6, 'Comprehensive', 'Stanford, CA'),
('Harvard University', 'USA', 99, 4, 'Comprehensive', 'Cambridge, MA'),
('University of Oxford', 'UK', 98, 3, 'Comprehensive', 'Oxford'),
('National University of Singapore (NUS)', 'Singapore', 92, 11, 'Comprehensive', 'Singapore'),
('IIT Bombay', 'India', 95, NULL, 'Engineering', 'Mumbai'),
('Tsinghua University', 'China', 90, 25, 'Engineering', 'Beijing'),
('Australian National University', 'Australia', 80, 67, 'Comprehensive', 'Canberra')
ON CONFLICT (name) DO UPDATE SET
  difficulty = EXCLUDED.difficulty,
  qs_rank = EXCLUDED.qs_rank,
  focus = EXCLUDED.focus,
  location = EXCLUDED.location;
