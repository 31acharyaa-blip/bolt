/*
# Seed opportunities part 2 (leadership, internship, research, club, event, workshop)
Idempotent upsert via ON CONFLICT (external_id).
*/

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Teach for Nepal Fellowship (Student Associate)',
 'Teach for Nepal', 'leadership', 'advanced',
 'A leadership development program where high-potential graduates teach in under-resourced government schools for 2 years.',
 'Nationwide', NULL, 0, true, '2026-02-28',
 'Full leadership fellowship, stipend, alumni network, deep impact',
 ARRAY['leadership','teaching','resilience','communication','project management'],
 'Bachelor''s degree (completed or final year), strong academics, Nepali fluency.',
 'Online application, essays, recommendation letters, 3-stage interviews.',
 '1) Reflect on inequality in education. 2) Draft essays. 3) Prep interviews. 4) Build teaching demo.',
 '[{"label":"Teach for Nepal","url":"https://www.teachfornepal.org"}]',
 'https://www.teachfornepal.org', 'tfn-fellowship', '2 years'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Youth Innovation Lab — Youth Leader Program',
 'Youth Innovation Lab (YI-Lab)', 'leadership', 'intermediate',
 'A 6-month leadership program training Nepal''s youth in civic tech, design thinking, and community project leadership.',
 'Kathmandu', 'Kathmandu', 0, true, '2025-07-31',
 'Leadership certificate, mentorship, project funding up to NPR 50,000',
 ARRAY['design thinking','project management','civic tech','leadership','facilitation'],
 '18-28; commitment of 6 hrs/week; basic interest in civic issues.',
 'Application, short essay, interview.',
 '1) Identify a community problem. 2) Draft a project idea. 3) Prepare for interview.',
 '[{"label":"Youth Innovation Lab","url":"https://www.yilab.org"}]',
 'https://www.yilab.org', 'yilab-yleader', '6 months'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Fusemachines AI Fellowship (Nepal)',
 'Fusemachines', 'internship', 'advanced',
 'A 6-month AI/ML micro-internship and training program for Nepali students, leading to placements and internships.',
 'Online', NULL, 0, true, '2025-09-30',
 'AI/ML training, paid internship, job referrals, hands-on projects',
 ARRAY['machine learning','python','data science','deep learning','git'],
 'Undergraduate or +2 graduates; programming + math basics.',
 'Application, coding test, technical interview.',
 '1) Complete Python + linear algebra refresh. 2) Build 1 ML project. 3) Practice LeetCode easy/medium.',
 '[{"label":"Fusemachines AI","url":"https://fusemachines.com"}]',
 'https://fusemachines.com', 'fuse-ai-fellow', '6 months'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'WWF Nepal Youth Conservation Internship',
 'WWF Nepal', 'internship', 'intermediate',
 '3-month internship working with WWF on conservation communication, community outreach, and field surveys.',
 'Kathmandu', 'Kathmandu', 0, true, '2025-08-15',
 'Stipend, field experience, conservation network, certificate',
 ARRAY['conservation','field research','communication','data collection'],
 'University students in 2nd year+; environment interest.',
 'Application, CV, short essay on a conservation issue.',
 '1) Read WWF Nepal''s annual report. 2) Draft essay. 3) Practice interview.',
 '[{"label":"WWF Nepal","url":"https://www.wwfnepal.org"}]',
 'https://www.wwfnepal.org', 'wwf-youth-intern', '3 months'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Kathmandu University Research Fellowship (Undergraduate)',
 'Kathmandu University', 'research', 'advanced',
 'Paid undergraduate research fellowship working with KU faculty on ongoing funded projects in science, engineering, and public health.',
 'Dhulikhel', 'Kavrepalanchok', 0, true, '2025-08-30',
 'Research publication opportunity, stipend NPR 15,000/mo, mentorship',
 ARRAY['research methods','data analysis','academic writing','lab skills'],
 '3rd/4th year undergraduates; GPA 3.0+; faculty recommendation.',
 'Application, CV, transcript, statement of research interest, faculty endorsement.',
 '1) Identify a faculty lab. 2) Email a tailored interest statement. 3) Read 3 recent lab papers.',
 '[{"label":"KU Research","url":"https://ku.edu.np/research"}]',
 'https://ku.edu.np/research', 'ku-research-fellow', '3-6 months'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Open Knowledge Nepal — Data Fellowship',
 'Open Knowledge Nepal', 'research', 'intermediate',
 'A fellowship teaching students to work with open government data: cleaning, visualizing, and publishing data stories.',
 'Online', NULL, 0, true, '2025-10-15',
 'Data journalism portfolio, data skills, certificate',
 ARRAY['data analysis','data visualization','journalism','open data','statistics'],
 'Undergraduate students; basic Excel/Python.',
 'Application, short data-task submission.',
 '1) Take a free data cleaning course. 2) Practice with Nepal Open Data Portal. 3) Draft a data story.',
 '[{"label":"Open Knowledge Nepal","url":"https://okfn.org/network/nepal"}]',
 'https://okfn.org/network/nepal', 'okn-data-fellow', '3 months'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Google Developer Student Club (DSC) — Chapter Member',
 'Google DSC Nepal', 'club', 'beginner',
 'Student-led tech club hosting workshops, hackathons, and project tracks. Multiple university chapters across Nepal.',
 'Nationwide', NULL, 0, true, NULL,
 'Tech projects, certificates, networking with Google mentors',
 ARRAY['web development','mobile apps','cloud','teamwork'],
 'Any enrolled university student.',
 'Join via your campus DSC chapter; register on the Google DSC portal.',
 '1) Find your campus DSC. 2) Attend the kickoff. 3) Join a project track.',
 '[{"label":"Google DSC","url":"https://developers.google.com/community/dsc"}]',
 'https://developers.google.com/community/dsc', 'dsc-member', 'Academic year'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Debate Club — St. Xavier''s College',
 'St. Xavier''s College', 'club', 'beginner',
 'Active debate society with weekly practice, inter-college tournaments, and Asian debate championships.',
 'Kathmandu', 'Kathmandu', 500, false, NULL,
 'Argumentation, confidence, tournament awards, public speaking mastery',
 ARRAY['public speaking','critical thinking','argumentation','research'],
 'Any +2 or bachelor''s student at SXC.',
 'Sign up at club fair; pay nominal membership.',
 '1) Attend weekly practice. 2) Watch past WSDC debates. 3) Co-debate a senior.',
 '[{"label":"St. Xavier''s College","url":"https://www.sxc.edu.np"}]',
 'https://www.sxc.edu.np', 'sxc-debate', 'Academic year'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'NASA Space Apps Challenge — Kathmandu',
 'NASA Space Apps & LOCUST', 'event', 'intermediate',
 'A 48-hour global hackathon where teams use NASA open data to build solutions. Kathmandu hosts one of the largest local events.',
 'Kathmandu', 'Kathmandu', 0, true, '2025-10-04',
 'Global recognition, mentorship, certificate, project portfolio',
 ARRAY['data science','space science','app development','teamwork','storytelling'],
 'Open to all ages; teams of 3-5.',
 'Register free; pitch project idea; form a team.',
 '1) Browse NASA data sets. 2) Pick a challenge. 3) Build a prototype over the weekend.',
 '[{"label":"Space Apps Challenge","url":"https://www.spaceappschallenge.org"}]',
 'https://www.spaceappschallenge.org', 'spaceapps-ktm', '48 hours'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'Hackathon Nepal — National Hackathon',
 'Hackathon Nepal', 'event', 'intermediate',
 'Annual national hackathon with prize pools. Themes: civic tech, climate, fintech.',
 'Kathmandu', 'Kathmandu', 0, true, '2025-12-10',
 'Cash prizes NPR 100,000+, internship offers, certificate',
 ARRAY['full stack development','ui/ux','pitching','product thinking'],
 'Teams of 2-4; students or early professionals.',
 'Register team, submit project abstract, attend pre-event bootcamp.',
 '1) Form a cross-discipline team. 2) Build a working prototype. 3) Polish demo + pitch deck.',
 '[{"label":"Hackathon Nepal","url":"https://hackathon.com.np"}]',
 'https://hackathon.com.np', 'hackathon-nepal', '36 hours'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'King''s College Business Workshop Series',
 'King''s College, Kathmandu', 'workshop', 'beginner',
 'Monthly entrepreneurship and finance workshops for students; certificate on full series.',
 'Kathmandu', 'Kathmandu', 0, true, NULL,
 'Certificate, business plan feedback, mentor matching',
 ARRAY['entrepreneurship','finance','business model canvas','pitching'],
 'High school and +2 students.',
 'Register online; attend sessions; submit a business plan.',
 '1) Identify a problem. 2) Sketch a business model canvas. 3) Prepare a 3-min pitch.',
 '[{"label":"King''s College","url":"https://kingscollege.edu.np"}]',
 'https://kingscollege.edu.np', 'kings-workshop', 'Series'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();

INSERT INTO opportunities
(title, organization, category, difficulty, description, location, district, cost_npr, is_free, deadline, benefits, skills_gained, eligibility, application_requirements, preparation_steps, resources, source_url, external_id, duration)
VALUES
(
 'British Council IELTS Workshop (Free)',
 'British Council Nepal', 'workshop', 'beginner',
 'Free workshop on IELTS structure, scoring, and prep strategy for students applying abroad.',
 'Kathmandu', 'Kathmandu', 0, true, '2025-09-05',
 'Test strategy, free materials, discounted mock test',
 ARRAY['english','test taking','academic writing'],
 'Students planning study abroad; 16+.',
 'Register free on British Council website.',
 '1) Take a diagnostic test. 2) Identify weak section. 3) Practice daily.',
 '[{"label":"British Council Nepal","url":"https://www.britishcouncil.org.np"}]',
 'https://www.britishcouncil.org.np', 'bc-ielts-workshop', '2 hours'
) ON CONFLICT (external_id) DO UPDATE SET
  title=EXCLUDED.title, organization=EXCLUDED.organization, category=EXCLUDED.category,
  description=EXCLUDED.description, deadline=EXCLUDED.deadline, benefits=EXCLUDED.benefits,
  application_requirements=EXCLUDED.application_requirements, preparation_steps=EXCLUDED.preparation_steps,
  resources=EXCLUDED.resources, source_url=EXCLUDED.source_url, last_updated=now();
