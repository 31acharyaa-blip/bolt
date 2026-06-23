import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { College, EducationLevel, SkillLevel } from '../types';
import { useEffect } from 'react';
import { ArrowRight, ArrowLeft, GraduationCap, MapPin, Sparkles, Target, Loader2 } from 'lucide-react';

const SUBJECTS = ['Science', 'Management', 'Humanities', 'Law', 'Education', 'Engineering', 'Medicine', 'Computer Science', 'Business', 'Arts'];
const INTERESTS = [
  'Technology', 'Robotics', 'Climate', 'Health', 'Education', 'Entrepreneurship',
  'Arts', 'Music', 'Sports', 'Debate', 'Writing', 'Mathematics', 'Physics',
  'Public Service', 'Research', 'Social Work', 'Media', 'Finance', 'Agriculture',
];
const DISTRICTS = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Kavrepalanchok', 'Pokhara', 'Kaski', 'Chitwan', 'Lalitpur', 'Biratnagar', 'Morang', 'Birgunj', 'Parsa', 'Butwal', 'Rupandehi', 'Dharan', 'Sunsari', 'Nepalgunj', 'Banke', 'Hetauda', 'Makwanpur', 'Other / Outside Nepal'];
const LEVELS: { id: SkillLevel; label: string; blurb: string }[] = [
  { id: 'beginner', label: 'Beginner', blurb: 'New to extracurriculars' },
  { id: 'intermediate', label: 'Intermediate', blurb: 'Some activities done' },
  { id: 'advanced', label: 'Advanced', blurb: 'Seasoned, targeting top colleges' },
];
const EDU: { id: EducationLevel; label: string; sub: string }[] = [
  { id: 'high_school', label: 'High School', sub: 'Class 9–10 / SEE' },
  { id: 'plus_two', label: '+2 / A-Levels', sub: 'Class 11–12' },
  { id: 'bachelors', label: 'Bachelors', sub: 'Undergraduate' },
];

export function Onboarding() {
  const { profile, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [edu, setEdu] = useState<EducationLevel | ''>(profile?.education_level as EducationLevel || '');
  const [grade, setGrade] = useState(profile?.grade_or_year || '');
  const [subject, setSubject] = useState(profile?.subject_track || '');
  const [interests, setInterests] = useState<string[]>(profile?.interests || []);
  const [district, setDistrict] = useState(profile?.district || 'Kathmandu');
  const [skill, setSkill] = useState<SkillLevel>(profile?.skill_level as SkillLevel || 'beginner');
  const [colleges, setColleges] = useState<College[]>([]);
  const [collegeQuery, setCollegeQuery] = useState('');
  const [targetCollege, setTargetCollege] = useState<College | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('colleges').select('*').order('difficulty', { ascending: false }).then(({ data }) => {
      if (data) setColleges(data as College[]);
    });
  }, []);

  const filteredColleges = collegeQuery
    ? colleges.filter((c) => c.name.toLowerCase().includes(collegeQuery.toLowerCase())).slice(0, 6)
    : colleges.slice(0, 6);

  const toggleInterest = (i: string) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const steps = ['You', 'Studies', 'Interests', 'Location', 'Level', 'Target college'];
  const last = step === steps.length - 1;

  const canNext = () => {
    if (step === 0) return fullName.trim().length > 0;
    if (step === 1) return !!edu && !!subject;
    if (step === 2) return interests.length > 0;
    if (step === 3) return !!district;
    if (step === 4) return !!skill;
    if (step === 5) return !!targetCollege;
    return false;
  };

  const finish = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: fullName.trim(),
      education_level: edu,
      grade_or_year: grade,
      subject_track: subject,
      interests,
      district,
      skill_level: skill,
      target_college_id: targetCollege?.id ?? null,
      target_college_name: targetCollege?.name ?? null,
      onboarded: true,
    }).eq('user_id', profile.user_id);
    setSaving(false);
    if (!error) await refreshProfile();
  };

  return (
    <div className="min-h-screen relative overflow-y-auto">
      <div className="pointer-events-none absolute inset-0">
        <div className="bg-dots absolute inset-0 opacity-50" />
        <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-brand-500/15 blur-3xl" style={{ animation: 'orb-drift-a 16s ease-in-out infinite' }} />
        <div className="absolute top-1/2 -left-24 w-72 h-72 rounded-full bg-sky2-500/10 blur-3xl" style={{ animation: 'orb-drift-b 20s ease-in-out infinite' }} />
      </div>

      <div className="relative max-w-xl mx-auto px-5 py-8">
        {/* progress steps */}
        <div className="flex items-center gap-1.5 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i <= step ? 'bg-brand-500' : 'bg-white/10'
                }`}
                style={{ width: i < step ? '100%' : undefined }}
              />
              <div className={`mt-1.5 text-[10px] uppercase tracking-wider font-bold ${i === step ? 'text-white' : 'text-white/30'}`}>
                {i + 1}
              </div>
            </div>
          ))}
        </div>

        <div key={step} className="animate-risefade">
          {step === 0 && (
            <Step icon={<GraduationCap className="w-6 h-6" />} title="Let's get to know you" sub="We'll personalise every recommendation.">
              <label className="text-xs font-semibold text-white/50">Full name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarati Sharma"
                className="field mt-1.5"
                autoFocus
              />
            </Step>
          )}

          {step === 1 && (
            <Step icon={<Sparkles className="w-6 h-6" />} title="Your studies" sub="So we match eligibility correctly.">
              <label className="text-xs font-semibold text-white/50 mb-2 block">Education level</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">
                {EDU.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => setEdu(e.id)}
                    className={`text-left p-3.5 rounded-2xl border transition-all ${
                      edu === e.id ? 'bg-brand-500/15 border-brand-400/60' : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="font-bold text-sm">{e.label}</div>
                    <div className="text-[11px] text-white/40 mt-0.5">{e.sub}</div>
                  </button>
                ))}
              </div>
              <label className="text-xs font-semibold text-white/50">Grade / Year</label>
              <input
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="e.g. Class 12, 2nd year"
                className="field mt-1.5 mb-5"
              />
              <label className="text-xs font-semibold text-white/50 mb-2 block">Subject / track</label>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSubject(s)}
                    className={`chip ${subject === s ? 'bg-brand-500 text-ink-950' : 'bg-white/[0.05] text-white/70 hover:bg-white/10'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 2 && (
            <Step icon={<Sparkles className="w-6 h-6" />} title="What do you care about?" sub="Pick at least 3 interests.">
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((i) => (
                  <button
                    key={i}
                    onClick={() => toggleInterest(i)}
                    className={`chip ${interests.includes(i) ? 'bg-brand-500 text-ink-950' : 'bg-white/[0.05] text-white/70 hover:bg-white/10'}`}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <p className="text-xs text-white/40 mt-3">{interests.length} selected</p>
            </Step>
          )}

          {step === 3 && (
            <Step icon={<MapPin className="w-6 h-6" />} title="Where are you?" sub="We surface nearby opportunities and show distance.">
              <div className="flex flex-wrap gap-2">
                {DISTRICTS.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDistrict(d)}
                    className={`chip ${district === d ? 'bg-brand-500 text-ink-950' : 'bg-white/[0.05] text-white/70 hover:bg-white/10'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 4 && (
            <Step icon={<Sparkles className="w-6 h-6" />} title="How experienced are you?" sub="Calibrates difficulty of recommendations.">
              <div className="space-y-2.5">
                {LEVELS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setSkill(l.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      skill === l.id ? 'bg-brand-500/15 border-brand-400/60' : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="font-bold">{l.label}</div>
                    <div className="text-xs text-white/40 mt-0.5">{l.blurb}</div>
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 5 && (
            <Step icon={<Target className="w-6 h-6" />} title="Your target college" sub="Sets the bar for your college-readiness score.">
              <input
                value={collegeQuery}
                onChange={(e) => setCollegeQuery(e.target.value)}
                placeholder="Search colleges…"
                className="field mb-3"
                autoFocus
              />
              <div className="space-y-2">
                {filteredColleges.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setTargetCollege(c)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                      targetCollege?.id === c.id ? 'bg-brand-500/15 border-brand-400/60' : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{c.name}</span>
                      <span className="text-[10px] font-bold text-white/40">{c.country}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-white/50">
                      {c.focus && <span>{c.focus}</span>}
                      {c.location && <span className="opacity-60">· {c.location}</span>}
                    </div>
                    <DiffBar difficulty={c.difficulty} />
                  </button>
                ))}
              </div>
              {targetCollege && (
                <p className="text-xs text-white/50 mt-3">
                  Selected: <span className="text-brand-300 font-semibold">{targetCollege.name}</span>. Your readiness starts at 0%.
                </p>
              )}
            </Step>
          )}
        </div>

        <div className="flex items-center gap-3 mt-8">
          {step > 0 && (
            <button onClick={() => setStep((s) => s - 1)} className="btn-ghost px-4">
              <ArrowLeft className="w-4.5 h-4.5" /> Back
            </button>
          )}
          <button
            onClick={() => (last ? finish() : setStep((s) => s + 1))}
            disabled={!canNext() || saving}
            className="btn-primary flex-1"
          >
            {saving ? (
              <Loader2 className="w-4.5 h-4.5 animate-spin" />
            ) : last ? (
              'Finish & enter Saarthi'
            ) : (
              <>
                Continue <ArrowRight className="w-4.5 h-4.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({ icon, title, sub, children }: { icon: React.ReactNode; title: string; sub: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-300 mb-4">
        {icon}
      </div>
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="text-white/50 text-sm mt-1 mb-6">{sub}</p>
      {children}
    </div>
  );
}

function DiffBar({ difficulty }: { difficulty: number }) {
  const pct = difficulty;
  const color = pct >= 90 ? 'bg-rose-400' : pct >= 70 ? 'bg-accent-500' : pct >= 45 ? 'bg-brand-500' : 'bg-sky2-500';
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-[10px] text-white/40 mb-1">
        <span>Selectivity</span>
        <span>{difficulty}/100</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
