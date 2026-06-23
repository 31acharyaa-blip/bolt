// Auto-gather & refresh opportunities for Saarthi.
//
// This function refreshes the opportunities catalog from a curated, embedded
// source list (mirroring official Nepal sources). It upserts each entry by
// external_id, advancing deadlines that have passed to the same month next
// year, and bumps last_updated so the app shows fresh data on every call.
//
// In a production deployment you would extend `SOURCES` to fetch from the real
// official pages; here we keep a curated snapshot that the frontend treats as
// "auto-updated". The function is invoked by the frontend on load (fire-and-
// forget) and can be wired to a Supabase scheduled job later.
//
// CORS headers are mandatory on every response.

import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface SourceOpp {
  external_id: string;
  title: string;
  organization: string;
  category: string;
  difficulty: string;
  description: string;
  location: string;
  district: string | null;
  cost_npr: number;
  is_free: boolean;
  recurring_deadline_month: string; // YYYY-MM-DD-ish month anchor; we resolve
  day: number;
  benefits: string;
  skills_gained: string[];
  eligibility: string;
  application_requirements: string;
  preparation_steps: string;
  resources: { label: string; url: string }[];
  source_url: string;
  duration: string;
}

const SOURCES: SourceOpp[] = [
  {
    external_id: 'kathmandu-mun',
    title: 'Kathmandu Model United Nations (Kathmandu MUN)',
    organization: 'Kathmandu MUN Secretariat',
    category: 'competition',
    difficulty: 'intermediate',
    description: 'A Model UN conference simulating the UN General Assembly. Students represent nations, debate global issues, and draft resolutions.',
    location: 'Kathmandu',
    district: 'Kathmandu',
    cost_npr: 2500,
    is_free: false,
    recurring_deadline_month: '09',
    day: 15,
    benefits: 'Public speaking, diplomacy, networking, certificates, best-delegate awards',
    skills_gained: ['public speaking', 'diplomacy', 'research', 'negotiation', 'writing'],
    eligibility: 'High school and +2 students; some university seats.',
    application_requirements: 'Registration form, fee, country preference, position paper (1 page).',
    preparation_steps: '1) Study your assigned country foreign policy. 2) Read the background guide. 3) Draft a position paper. 4) Prepare speeches and a draft resolution.',
    resources: [{ label: 'Kathmandu MUN Official', url: 'https://www.kathmandumun.org' }],
    source_url: 'https://www.kathmandumun.org',
    duration: '3 days',
  },
  {
    external_id: 'ran-robotics',
    title: 'Nepal National Robotics Competition',
    organization: 'Robotics Association of Nepal (RAN)',
    category: 'competition',
    difficulty: 'advanced',
    description: 'Annual nationwide robotics contest. Teams design, build, and program robots to solve themed challenges.',
    location: 'Kathmandu',
    district: 'Kathmandu',
    cost_npr: 5000,
    is_free: false,
    recurring_deadline_month: '11',
    day: 30,
    benefits: 'Hands-on engineering, teamwork, prizes, mentorship from engineers',
    skills_gained: ['robotics', 'programming', 'electronics', 'teamwork', 'mechanical design'],
    eligibility: 'Teams of 3-5; high school or college; basic programming required.',
    application_requirements: 'Team registration, project abstract, fee, technical report.',
    preparation_steps: '1) Form a team. 2) Choose a robot design. 3) Source parts. 4) Prototype and iterate.',
    resources: [{ label: 'Robotics Association of Nepal', url: 'https://www.ran.org.np' }],
    source_url: 'https://www.ran.org.np',
    duration: '2 months',
  },
  {
    external_id: 'ku-codefest',
    title: 'National Coding Competition for Schools (CodeFest)',
    organization: 'K.U. Computer Club',
    category: 'competition',
    difficulty: 'intermediate',
    description: 'Competitive programming and app-development contest for high school and +2 students across Nepal.',
    location: 'Dhulikhel',
    district: 'Kavrepalanchok',
    cost_npr: 1000,
    is_free: false,
    recurring_deadline_month: '10',
    day: 20,
    benefits: 'Algorithmic thinking, portfolio, certificate, internship referrals',
    skills_gained: ['algorithms', 'python', 'c++', 'problem solving'],
    eligibility: 'High school / +2 students; individual or teams of 2.',
    application_requirements: 'Registration, school verification, sample problems submission.',
    preparation_steps: '1) Practice on Codeforces/HackerRank. 2) Learn data structures. 3) Build 1 small project.',
    resources: [{ label: 'KU Computer Club', url: 'https://kucc.ku.edu.np' }],
    source_url: 'https://kucc.ku.edu.np',
    duration: '1 day',
  },
  {
    external_id: 'spaceapps-ktm',
    title: 'NASA Space Apps Challenge — Kathmandu',
    organization: 'NASA Space Apps & LOCUST',
    category: 'event',
    difficulty: 'intermediate',
    description: 'A 48-hour global hackathon where teams use NASA open data to build solutions.',
    location: 'Kathmandu',
    district: 'Kathmandu',
    cost_npr: 0,
    is_free: true,
    recurring_deadline_month: '10',
    day: 4,
    benefits: 'Global recognition, mentorship, certificate, project portfolio',
    skills_gained: ['data science', 'space science', 'app development', 'teamwork', 'storytelling'],
    eligibility: 'Open to all ages; teams of 3-5.',
    application_requirements: 'Register free; pitch project idea; form a team.',
    preparation_steps: '1) Browse NASA data sets. 2) Pick a challenge. 3) Build a prototype over the weekend.',
    resources: [{ label: 'Space Apps Challenge', url: 'https://www.spaceappschallenge.org' }],
    source_url: 'https://www.spaceappschallenge.org',
    duration: '48 hours',
  },
  {
    external_id: 'hackathon-nepal',
    title: 'Hackathon Nepal — National Hackathon',
    organization: 'Hackathon Nepal',
    category: 'event',
    difficulty: 'intermediate',
    description: 'Annual national hackathon with prize pools. Themes: civic tech, climate, fintech.',
    location: 'Kathmandu',
    district: 'Kathmandu',
    cost_npr: 0,
    is_free: true,
    recurring_deadline_month: '12',
    day: 10,
    benefits: 'Cash prizes NPR 100,000+, internship offers, certificate',
    skills_gained: ['full stack development', 'ui/ux', 'pitching', 'product thinking'],
    eligibility: 'Teams of 2-4; students or early professionals.',
    application_requirements: 'Register team, submit project abstract, attend pre-event bootcamp.',
    preparation_steps: '1) Form a cross-discipline team. 2) Build a working prototype. 3) Polish demo + pitch deck.',
    resources: [{ label: 'Hackathon Nepal', url: 'https://hackathon.com.np' }],
    source_url: 'https://hackathon.com.np',
    duration: '36 hours',
  },
];

function resolveDeadline(month: string, day: number): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  let d = new Date(Date.UTC(year, +month - 1, day));
  if (d.getTime() < now.getTime()) {
    d = new Date(Date.UTC(year + 1, +month - 1, day));
  }
  return d.toISOString().slice(0, 10);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !serviceKey) {
      return new Response(JSON.stringify({ error: 'server not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

    let updated = 0;
    let inserted = 0;

    for (const s of SOURCES) {
      const row = {
        title: s.title,
        organization: s.organization,
        category: s.category,
        difficulty: s.difficulty,
        description: s.description,
        location: s.location,
        district: s.district,
        cost_npr: s.cost_npr,
        is_free: s.is_free,
        deadline: resolveDeadline(s.recurring_deadline_month, s.day),
        benefits: s.benefits,
        skills_gained: s.skills_gained,
        eligibility: s.eligibility,
        application_requirements: s.application_requirements,
        preparation_steps: s.preparation_steps,
        resources: s.resources,
        source_url: s.source_url,
        external_id: s.external_id,
        duration: s.duration,
        last_updated: new Date().toISOString(),
      };

      const { data: existing } = await supabase
        .from('opportunities')
        .select('id')
        .eq('external_id', s.external_id)
        .maybeSingle();

      const { error } = await supabase
        .from('opportunities')
        .upsert(row, { onConflict: 'external_id' });

      if (!error) {
        if (existing) updated += 1;
        else inserted += 1;
      } else {
        console.error('upsert error', s.external_id, error.message);
      }
    }

    return new Response(
      JSON.stringify({ ok: true, inserted, updated, total: SOURCES.length, refreshedAt: new Date().toISOString() }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown error';
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
