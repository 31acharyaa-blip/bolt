import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { College, Activity } from '../types';
import { CATEGORY_META } from '../lib/categoryMeta';
import type { Tab } from './AppShell';
import {
  rankForXp, nextRank, rankProgress, readinessPercent, readinessLabel, RANKS,
} from '../lib/engine';
import { distanceKm, matchScore } from '../lib/distance';
import type { Opportunity } from '../types';
import {
  Edit2, X, Search, GraduationCap, Sparkles, Trophy,
  Check, Loader2, Target, LogOut, Award, ChevronRight,
} from 'lucide-react';

export function ProfileScreen({ setTab }: { setTab: (t: Tab) => void }) {
  const { profile, signOut, refreshProfile } = useAuth();
  const [college, setCollege] = useState<College | null>(null);
  const [showCollegePicker, setShowCollegePicker] = useState(false);
  const [recommended, setRecommended] = useState<Opportunity[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!profile) return;
    if (profile.target_college_id) {
      supabase.from('colleges').select('*').eq('id', profile.target_college_id).maybeSingle()
        .then(({ data }) => setCollege(data as College | null));
    }
    supabase.from('opportunities').select('*').order('last_updated', { ascending: false }).limit(80)
      .then(({ data }) => {
        if (!data || !profile) return;
        const ranked = (data as Opportunity[])
          .map((o) => ({
            o,
            score: matchScore({
              interests: profile.interests || [], skillLevel: profile.skill_level || 'beginner',
              district: profile.district, opportunity: o,
            }),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3).map((x) => x.o);
        setRecommended(ranked);
      });
    supabase.from('activities').select('*').eq('user_id', profile.user_id).order('created_at', { ascending: false })
      .then(({ data }) => setActivities((data || []) as Activity[]));
  }, [profile]);

  const xp = profile?.xp || 0;
  const rank = rankForXp(xp);
  const next = nextRank(xp);
  const rp = rankProgress(xp);
  const readiness = readinessPercent(xp, college?.difficulty || 50);
  const rLabel = readinessLabel(readiness);

  const skillCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activities.forEach((a) => (a.skills_gained || []).forEach((s) => { counts[s] = (counts[s] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [activities]);

  if (!profile) return null;

  return (
    <div className="space-y-4 animate-risefade">
      {/* profile header */}
      <div className="card p-4 relative overflow-hidden" style={{ animation: 'risefade 0.3s ease-out 0.05s both' }}>
        <div
          className="absolute -top-12 -right-8 w-36 h-36 rounded-full blur-3xl pointer-events-none"
          style={{ background: `${rank.color}30` }}
        />
        <div className="relative flex items-center gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl grid place-items-center font-black text-xl text-white"
            style={{
              background: `linear-gradient(135deg, ${rank.color}, ${rank.color}88)`,
              boxShadow: `0 0 24px ${rank.color}55`,
              animation: 'pop 0.4s ease-out 0.15s both',
            }}
          >
            {(profile.full_name || 'S').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-extrabold leading-tight truncate">{profile.full_name || 'Student'}</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: rank.color, boxShadow: `0 0 6px ${rank.color}` }} />
              <span className="text-sm font-bold" style={{ color: rank.color }}>{rank.name}</span>
              <span className="text-[10px] text-white/35">· {xp} XP</span>
            </div>
            <p className="text-[10px] text-white/35 mt-0.5">
              {profile.education_level ? prettyEdu(profile.education_level) : ''}
              {profile.subject_track ? ` · ${profile.subject_track}` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* target college / readiness */}
      <div className="card p-4" style={{ animation: 'risefade 0.3s ease-out 0.09s both' }}>
        <div className="flex items-center gap-1.5 section-title mb-2.5">
          <Target className="w-3.5 h-3.5" /> Target College
        </div>
        {college ? (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-extrabold leading-tight">{college.name}</h3>
                <p className="text-[10px] text-white/35 mt-0.5">{college.country}{college.focus ? ` · ${college.focus}` : ''}</p>
              </div>
              <button
                onClick={() => setShowCollegePicker(true)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/70 transition-all active:scale-90"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-3">
              <div className="flex items-end justify-between mb-1.5">
                <span className="text-[10px] text-white/35">Readiness</span>
                <span className="text-sm font-extrabold text-brand-400">{readiness.toFixed(0)}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-sky2-500 bar-fill"
                  style={{ width: `${readiness}%` }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[10px]">
                <span className="text-brand-400 font-bold">{rLabel}</span>
                <span className="text-white/30">Selectivity {college.difficulty}/100</span>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowCollegePicker(true)}
            className="w-full p-4 rounded-2xl border border-dashed border-white/12 hover:border-brand-400/35 transition-all text-left group"
          >
            <GraduationCap className="w-4 h-4 text-white/30 mb-1.5 group-hover:text-brand-400 transition-colors" />
            <h4 className="font-bold text-sm">Choose your target college</h4>
            <p className="text-[11px] text-white/35 mt-0.5">Sets your readiness bar. Starts at 0%.</p>
          </button>
        )}
      </div>

      {/* rank progress */}
      <div className="card p-4" style={{ animation: 'risefade 0.3s ease-out 0.13s both' }}>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5 section-title"><Award className="w-3.5 h-3.5" /> Rank</div>
          <span className="text-[10px] text-white/35">{xp} / {next?.min || xp} XP</span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden mb-1.5">
          <div className="h-full rounded-full bar-fill" style={{ width: `${rp * 100}%`, background: rank.color }} />
        </div>
        {next
          ? <p className="text-[10px] text-white/40">{next.min - xp} XP until <span style={{ color: next.color }} className="font-bold">{next.name}</span></p>
          : <p className="text-[10px] text-brand-400 font-bold">Highest rank — Laureate.</p>}
        <div className="flex justify-between gap-1 mt-3">
          {RANKS.map((r) => {
            const reached = xp >= r.min;
            const cur = rank.name === r.name;
            return (
              <div key={r.name} className="flex-1 text-center">
                <div
                  className="mx-auto w-6 h-6 rounded-full grid place-items-center text-[9px] font-black transition-all duration-300"
                  style={{
                    background: reached ? r.color : 'rgba(255,255,255,0.05)',
                    color: reached ? '#060d1f' : 'rgba(255,255,255,0.25)',
                    transform: cur ? 'scale(1.2)' : 'scale(1)',
                    boxShadow: cur ? `0 0 10px ${r.color}88` : 'none',
                  }}
                >{r.icon}</div>
                <div className="text-[8px] mt-0.5 font-bold" style={{ color: reached ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)' }}>
                  {r.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* skills */}
      <div className="card p-4" style={{ animation: 'risefade 0.3s ease-out 0.17s both' }}>
        <div className="flex items-center gap-1.5 section-title mb-2.5"><Sparkles className="w-3.5 h-3.5" /> Skills gained</div>
        {skillCounts.length === 0
          ? <p className="text-sm text-white/35">Log activities to see skills accumulate here.</p>
          : (
            <div className="flex flex-wrap gap-1.5 stagger">
              {skillCounts.map(([skill, count]) => (
                <span key={skill} className="chip bg-white/[0.05] text-white/70">
                  {skill} <span className="text-white/30">×{count}</span>
                </span>
              ))}
            </div>
          )}
      </div>

      {/* recommendations */}
      <div style={{ animation: 'risefade 0.3s ease-out 0.2s both' }}>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-extrabold">Recommended for you</h2>
          <button onClick={() => setTab('opportunities')} className="text-[11px] text-brand-400 font-bold inline-flex items-center gap-0.5 hover:text-brand-300 transition-colors">
            All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-2 stagger">
          {recommended.map((o) => {
            const meta = CATEGORY_META[o.category as keyof typeof CATEGORY_META];
            const dist = distanceKm(profile.district, o.district);
            return (
              <button key={o.id} onClick={() => setTab('opportunities')} className="card-hover p-3 w-full text-left flex items-center gap-2.5 group">
                <div className={`shrink-0 w-8 h-8 rounded-lg grid place-items-center ${meta.bg} ${meta.fg} group-hover:scale-110 transition-transform`}>
                  {meta.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm truncate">{o.title}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-white/35 mt-0.5">
                    <span>{meta.label}</span>
                    {dist !== null && <span>· {dist} km</span>}
                    {o.is_free && <span className="text-brand-400">· Free</span>}
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-white/25 group-hover:text-white/60 group-hover:translate-x-0.5 transition-all" />
              </button>
            );
          })}
        </div>
      </div>

      {/* finish button — compact, animated */}
      <div className="flex justify-center py-1" style={{ animation: 'risefade 0.3s ease-out 0.24s both' }}>
        <FinishButton xp={xp} collegeDifficulty={college?.difficulty || 50} profile={profile} onUpdate={refreshProfile} />
      </div>

      <button
        onClick={signOut}
        className="btn-ghost w-full py-2.5 text-sm text-white/50 hover:text-white/80"
        style={{ animation: 'risefade 0.3s ease-out 0.27s both' }}
      >
        <LogOut className="w-4 h-4" /> Sign out
      </button>

      {showCollegePicker && (
        <CollegePicker
          onClose={() => setShowCollegePicker(false)}
          onPicked={async (c) => {
            await supabase.from('profiles').update({ target_college_id: c.id, target_college_name: c.name }).eq('user_id', profile.user_id);
            setCollege(c);
            setShowCollegePicker(false);
            await refreshProfile();
          }}
        />
      )}
    </div>
  );
}

function FinishButton({ xp, collegeDifficulty, profile, onUpdate }: {
  xp: number;
  collegeDifficulty: number;
  profile: { readiness: number; user_id: string };
  onUpdate: () => Promise<void>;
}) {
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const snapshot = Math.round(readinessPercent(xp, collegeDifficulty));

  const finish = async () => {
    setSaving(true);
    await supabase.from('profiles').update({ readiness: snapshot }).eq('user_id', profile.user_id);
    setSaving(false);
    setDone(true);
    await onUpdate();
  };

  if (done) {
    return (
      <button disabled className="btn-finish-done">
        <Check className="w-3.5 h-3.5" /> Finalized · {snapshot}% ready
      </button>
    );
  }

  return (
    <button onClick={finish} disabled={saving} className="btn-finish">
      {saving
        ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
        : <><Trophy className="w-3.5 h-3.5" /> Finalize profile</>}
    </button>
  );
}

function CollegePicker({ onClose, onPicked }: { onClose: () => void; onPicked: (c: College) => void }) {
  const [query, setQuery] = useState('');
  const [colleges, setColleges] = useState<College[]>([]);

  useEffect(() => {
    supabase.from('colleges').select('*').order('difficulty').then(({ data }) => setColleges((data || []) as College[]));
  }, []);

  const filtered = query ? colleges.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())) : colleges;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" style={{ animation: 'risefade 0.2s ease-out both' }} />
      <div
        className="relative w-full sm:max-w-md bg-ink-900/95 border border-white/10 rounded-t-3xl sm:rounded-3xl max-h-[85vh] overflow-y-auto"
        style={{ animation: 'risefade 0.25s ease-out both' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-white/[0.07] sticky top-0 bg-ink-900/90 backdrop-blur z-10">
          <h3 className="font-extrabold">Pick your college</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors active:scale-90">
            <X className="w-4.5 h-4.5 text-white/50" />
          </button>
        </div>
        <div className="p-4">
          <div className="relative mb-3">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="field pl-10 text-sm" autoFocus />
          </div>
          <div className="space-y-1.5 stagger">
            {filtered.map((c) => (
              <button
                key={c.id}
                onClick={() => onPicked(c)}
                className="w-full text-left p-3 rounded-xl bg-white/[0.04] border border-white/[0.07] hover:border-brand-400/35 hover:bg-white/[0.08] transition-all active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{c.name}</span>
                  <span className="text-[10px] text-white/35">{c.country}</span>
                </div>
                {c.focus && <p className="text-[10px] text-white/35 mt-0.5">{c.focus}{c.location ? ` · ${c.location}` : ''}</p>}
                <div className="mt-2 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 bar-fill"
                    style={{ width: `${c.difficulty}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function prettyEdu(e: string) {
  return e === 'high_school' ? 'High School' : e === 'plus_two' ? '+2 / A-Levels' : e === 'bachelors' ? 'Bachelors' : e;
}
