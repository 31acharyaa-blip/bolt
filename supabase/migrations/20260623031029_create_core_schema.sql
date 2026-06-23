/*
# Saarthi core schema

This migration creates the full data model for a student-focused extracurricular
opportunity app for Nepal. It supports auth (sign-in required), per-user profiles,
a shared (curated) opportunities catalog, per-student goals, logged activities
(that earn XP), a target-college readiness score, and a rank system.

## 1. Tables

### colleges
- Shared catalog of colleges/universities a Nepali student may target.
- `difficulty` (0-100) drives how hard the readiness bar is.

### profiles
- One row per auth user. Stores education level, subject/track, interests,
  district, skill level, target college, XP (starts 0), readiness (starts 0).
- `user_id` references auth.users, defaults to auth.uid().

### opportunities
- Shared catalog of extracurriculars across Nepal.
- Location/district, cost, deadline, eligibility, benefits/skills, application
  requirements, preparation steps, resources/links, source URL, external_id.

### goals
- Per-student targets (hours, competitions, leadership, etc.).

### activities
- Per-student log of completed extracurriculars awarding XP.

## 2. Security
- RLS on all tables.
- opportunities + colleges: readable by anon+authenticated (shared catalog).
- profiles, goals, activities: owner-scoped CRUD (authenticated, own rows).

## 3. Notes
- Readiness computed in-app from xp + college difficulty; profile.readiness is
  a cached snapshot.
*/

-- ===== colleges (must exist before profiles FK) =====
CREATE TABLE IF NOT EXISTS colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL DEFAULT 'Nepal',
  difficulty integer NOT NULL DEFAULT 50,
  qs_rank integer,
  focus text,
  location text,
  notes text,
  created_at timestamptz DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS colleges_name_uidx ON colleges (name);

ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_colleges" ON colleges;
CREATE POLICY "read_colleges" ON colleges FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "write_colleges_authed" ON colleges;
CREATE POLICY "write_colleges_authed" ON colleges FOR INSERT
  TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_colleges_authed" ON colleges;
CREATE POLICY "update_colleges_authed" ON colleges FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_colleges_authed" ON colleges;
CREATE POLICY "delete_colleges_authed" ON colleges FOR DELETE
  TO authenticated USING (true);

-- ===== profiles =====
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  education_level text,
  grade_or_year text,
  subject_track text,
  interests text[] DEFAULT '{}',
  district text,
  skill_level text DEFAULT 'beginner',
  target_college_id uuid REFERENCES colleges(id) ON DELETE SET NULL,
  target_college_name text,
  xp integer NOT NULL DEFAULT 0,
  readiness integer NOT NULL DEFAULT 0,
  onboarded boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_uidx ON profiles (user_id);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ===== opportunities =====
CREATE TABLE IF NOT EXISTS opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  organization text,
  category text NOT NULL,
  difficulty text DEFAULT 'intermediate',
  description text,
  location text,
  district text,
  cost_npr integer DEFAULT 0,
  is_free boolean DEFAULT true,
  deadline date,
  benefits text,
  skills_gained text[] DEFAULT '{}',
  eligibility text,
  application_requirements text,
  preparation_steps text,
  resources jsonb DEFAULT '[]',
  source_url text,
  external_id text,
  duration text,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS opportunities_category_idx ON opportunities (category);
CREATE INDEX IF NOT EXISTS opportunities_deadline_idx ON opportunities (deadline);
CREATE INDEX IF NOT EXISTS opportunities_district_idx ON opportunities (district);
CREATE UNIQUE INDEX IF NOT EXISTS opportunities_external_id_uidx ON opportunities (external_id);

ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_opportunities" ON opportunities;
CREATE POLICY "read_opportunities" ON opportunities FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "write_opportunities_authed" ON opportunities;
CREATE POLICY "write_opportunities_authed" ON opportunities FOR INSERT
  TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_opportunities_authed" ON opportunities;
CREATE POLICY "update_opportunities_authed" ON opportunities FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_opportunities_authed" ON opportunities;
CREATE POLICY "delete_opportunities_authed" ON opportunities FOR DELETE
  TO authenticated USING (true);

-- ===== goals =====
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text,
  target_value numeric NOT NULL DEFAULT 1,
  current_value numeric NOT NULL DEFAULT 0,
  unit text DEFAULT '',
  deadline date,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS goals_user_idx ON goals (user_id);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_goals" ON goals;
CREATE POLICY "select_own_goals" ON goals FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_goals" ON goals;
CREATE POLICY "insert_own_goals" ON goals FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_goals" ON goals;
CREATE POLICY "update_own_goals" ON goals FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_goals" ON goals;
CREATE POLICY "delete_own_goals" ON goals FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ===== activities =====
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_id uuid REFERENCES opportunities(id) ON DELETE SET NULL,
  goal_id uuid REFERENCES goals(id) ON DELETE SET NULL,
  title text NOT NULL,
  category text,
  date_done date DEFAULT CURRENT_DATE,
  hours numeric DEFAULT 0,
  skills_gained text[] DEFAULT '{}',
  reflection text,
  outcome text,
  xp_awarded integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activities_user_idx ON activities (user_id);
CREATE INDEX IF NOT EXISTS activities_created_idx ON activities (created_at DESC);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_activities" ON activities;
CREATE POLICY "select_own_activities" ON activities FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_activities" ON activities;
CREATE POLICY "insert_own_activities" ON activities FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_activities" ON activities;
CREATE POLICY "update_own_activities" ON activities FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_activities" ON activities;
CREATE POLICY "delete_own_activities" ON activities FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ===== updated_at triggers =====
CREATE OR REPLACE FUNCTION bump_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS profiles_bump ON profiles;
CREATE TRIGGER profiles_bump BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION bump_updated_at();

DROP TRIGGER IF EXISTS goals_bump ON goals;
CREATE TRIGGER goals_bump BEFORE UPDATE ON goals
  FOR EACH ROW EXECUTE FUNCTION bump_updated_at();
