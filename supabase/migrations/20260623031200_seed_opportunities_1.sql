/*
# Seed opportunities part 1 (competitions + volunteering)
Idempotent upsert via ON CONFLICT (external_id).
*/

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Kathmandu Model United Nations (Kathmandu MUN)',
 'Kathmandu MUN Secretariat', 'competition', 'intermediate',
 'A Model UN conference simulating the UN General Assembly. Students represent nations, debate global issues, and draft resolutions.',
 'Kathmandu', 'Kathmandu', 2500, false, '2025-09-15',
 'Public speaking, diplomacy, networking, certificates, best-delegate awards',
 ARRAY['public speaking','diplomacy','research','negotiation','writing'],
 'High school and +2 students; some university seats.',
 'Registration form, fee, country preference, position paper (1 page).',
 '1) Study your assigned country''s foreign policy. 2) Read the background guide. 3) Draft a position paper. 4) Prepare speeches and a draft resolution.',
 '[{"label":"Kathmandu MUN Official","url":"https://www.kathmandumun.org"}]',
 'https://www.kathmandumun.org', 'kathmandu-mun', '3 days'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Nepal National Robotics Competition',
 'Robotics Association of Nepal (RAN)', 'competition', 'advanced',
 'Annual nationwide robotics contest. Teams design, build, and program robots to solve themed challenges.',
 'Kathmandu', 'Kathmandu', 5000, false, '2025-11-30',
 'Hands-on engineering, teamwork, prizes, mentorship from engineers',
 ARRAY['robotics','programming','electronics','teamwork','mechanical design'],
 'Teams of 3-5; high school or college; basic programming required.',
 'Team registration, project abstract, fee, technical report.',
 '1) Form a team. 2) Choose a robot design. 3) Source parts. 4) Prototype and iterate. 5) Test on a mock arena.',
 '[{"label":"Robotics Association of Nepal","url":"https://www.ran.org.np"}]',
 'https://www.ran.org.np', 'ran-robotics', '2 months'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'National Coding Competition for Schools (CodeFest)',
 'K.U. Computer Club', 'competition', 'intermediate',
 'Competitive programming and app-development contest for high school and +2 students across Nepal.',
 'Dhulikhel', 'Kavrepalanchok', 1000, false, '2025-10-20',
 'Algorithmic thinking, portfolio, certificate, internship referrals',
 ARRAY['algorithms','python','c++','problem solving'],
 'High school / +2 students; individual or teams of 2.',
 'Registration, school verification, sample problems submission.',
 '1) Practice on Codeforces/HackerRank. 2) Learn data structures. 3) Build 1 small project.',
 '[{"label":"KU Computer Club","url":"https://kucc.ku.edu.np"}]',
 'https://kucc.ku.edu.np', 'ku-codefest', '1 day'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Nepal Science Olympiad (NSO) Selection Camp',
 'Nepal Science Olympiad Committee', 'competition', 'advanced',
 'Training and selection camp for Nepal''s International Science Olympiad teams (Physics, Chemistry, Biology, Math, Informatics).',
 'Kirtipur', 'Kathmandu', 0, true, '2025-08-10',
 'Olympiad-level training, international exposure, medals',
 ARRAY['physics','chemistry','biology','mathematics','problem solving'],
 'Top high school students; selection test required.',
 'Application, school recommendation, selection exam.',
 '1) Master high school syllabus. 2) Solve past IPhO/IChO papers. 3) Attend district selection test.',
 '[{"label":"Nepal Science Olympiad","url":"https://nepalolympiad.org.np"}]',
 'https://nepalolympiad.org.np', 'nso-camp', '2 weeks'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Nepal Physics Olympiad (District Round)',
 'Nepal Physics Olympiad Committee', 'competition', 'advanced',
 'District-level selection for Nepal''s team to the International Physics Olympiad (IPhO).',
 'Nationwide', NULL, 0, true, '2025-09-20',
 'Olympiad medal potential, national ranking, scholarship chances',
 ARRAY['physics','problem solving','mathematics'],
 'High school / +2 Science students.',
 'Register via school; sit district exam.',
 '1) Master HSEB +2 physics. 2) Solve IPhO past papers. 3) Practice under timed conditions.',
 '[{"label":"Nepal Physics Olympiad","url":"https://nepalolympiad.org.np"}]',
 'https://nepalolympiad.org.np', 'nepal-phys-olympiad', 'District exam'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Leo Club Volunteering Program',
 'Leo Club of Kathmandu (Lions International)', 'volunteering', 'beginner',
 'Ongoing community volunteer program: school teaching, blood drives, clean-up campaigns, and elderly home visits.',
 'Kathmandu', 'Kathmandu', 0, true, NULL,
 'Volunteer hours certificate, leadership track, community impact',
 ARRAY['community service','event management','communication','empathy'],
 'Students aged 12-30; open enrollment.',
 'Membership form, small membership fee waived for students.',
 '1) Attend a Leo Club meeting. 2) Pick a recurring project. 3) Log hours each week.',
 '[{"label":"Leo Club District 325","url":"https://www.lionsclubs.org"}]',
 'https://www.lionsclubs.org', 'leo-club-kathmandu', 'Ongoing'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Blood Donation Volunteering — Nepal Red Cross Society',
 'Nepal Red Cross Society', 'volunteering', 'beginner',
 'Volunteer at regular blood donation camps organized nationwide by NRCS. Help with registration, donor care, and logistics.',
 'Nationwide', NULL, 0, true, NULL,
 'Verified volunteer hours, first-aid exposure, networking',
 ARRAY['first aid','logistics','public health','communication'],
 '16+; basic training provided on-site.',
 'Walk-in registration; provide a photo and student ID.',
 '1) Contact local NRCS chapter. 2) Attend orientation. 3) Sign up for camps monthly.',
 '[{"label":"Nepal Red Cross Society","url":"https://www.nrcs.org"}]',
 'https://www.nrcs.org', 'nrcs-blood', 'Ongoing'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Pokhara Lakeside Clean-Up Drive',
 'Pokhara Municipality & NGOs', 'volunteering', 'beginner',
 'Monthly lakeside clean-up and waste-awareness drive. Verified hours and refreshments.',
 'Pokhara', 'Kaski', 0, true, NULL,
 'Verified hours, environmental impact, networking',
 ARRAY['environment','teamwork','public awareness'],
 'All ages welcome; bring gloves.',
 'Walk-in registration at Lakeside.',
 '1) Show up at 7am at Lakeside. 2) Wear closed shoes. 3) Log hours with coordinator.',
 '[{"label":"Pokhara Municipality","url":"https://pokharamun.gov.np"}]',
 'https://pokharamun.gov.np', 'pokhara-cleanup', 'Monthly'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();
