export type EducationLevel = 'high_school' | 'plus_two' | 'bachelors';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type OpportunityCategory =
  | 'competition'
  | 'volunteering'
  | 'leadership'
  | 'internship'
  | 'workshop'
  | 'research'
  | 'club'
  | 'event';

export interface Resource {
  label: string;
  url: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string | null;
  category: OpportunityCategory;
  difficulty: Difficulty | string;
  description: string | null;
  location: string | null;
  district: string | null;
  cost_npr: number | null;
  is_free: boolean | null;
  deadline: string | null;
  benefits: string | null;
  skills_gained: string[] | null;
  eligibility: string | null;
  application_requirements: string | null;
  preparation_steps: string | null;
  resources: Resource[] | null;
  source_url: string | null;
  external_id: string | null;
  duration: string | null;
  last_updated: string | null;
  created_at: string | null;
}

export interface College {
  id: string;
  name: string;
  country: string;
  difficulty: number;
  qs_rank: number | null;
  focus: string | null;
  location: string | null;
  notes: string | null;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  education_level: EducationLevel | string | null;
  grade_or_year: string | null;
  subject_track: string | null;
  interests: string[] | null;
  district: string | null;
  skill_level: SkillLevel | string | null;
  target_college_id: string | null;
  target_college_name: string | null;
  xp: number;
  readiness: number;
  onboarded: boolean;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  target_value: number;
  current_value: number;
  unit: string | null;
  deadline: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  user_id: string;
  opportunity_id: string | null;
  goal_id: string | null;
  title: string;
  category: string | null;
  date_done: string;
  hours: number;
  skills_gained: string[] | null;
  reflection: string | null;
  outcome: string | null;
  xp_awarded: number;
  created_at: string;
}
