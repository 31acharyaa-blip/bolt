import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Activity, Goal } from '../types';
import {
  rankForXp, nextRank, rankProgress, readinessPercent, readinessLabel, xpForReadiness, RANKS,
} from '../lib/engine';
import { CATEGORY_META } from '../lib/categoryMeta';
import type { Tab } from './AppShell';
import {
  TrendingUp, Award, Target, Flame, CheckCircle2, ChevronRight,
  GraduationCap, Zap, ArrowRight, Sparkles, Trophy,
} from 'lucide-react';

export function DashboardScreen({ setTab }: { setTab: (t: Tab) => void }) {
  const { profile } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [college, setCollege] = useState<{ name: string; difficulty: number } | null>(null);

  useEffect(() => {
    if (!profile) return;
    supabase.from('activities').select('*').eq('user_id', profile.user_id)
      .order('created_at', { ascending: false }).limit(5)
      .then(({ data }) => setActivities((data || []) as Activity[]));
    supabase.from('goals').select('*').eq('user_id', profile.user_id)
      .order('created_at', { ascending: false }).limit(3)
      .then(({ data }) => setGoals((data || []) as Goal[]));
    if (profile.target_college_id) {
      supabase.from('colleges').select('name,difficulty').eq('id', profile.target_college_id).maybeSingle()
        .then(({ data }) => setCollege(data as { name: string; difficulty: number } | null));
    } else if (profile.target_college_name) {
      setCollege({ name: profile.target_college_name, difficulty: 55 });
    }
  }, [profile]);

  const xp = profile?.xp || 0;
  const rank = rankForXp(xp);
  const next = nextRank(xp);
  const rp = rankProgress(xp);
  const difficulty = college?.difficulty || 50;
  const readiness = readinessPercent(xp, difficulty);
  const rLabel = readinessLabel(readiness);
  const xpToNextRank = next ? next.min - xp : 0;
  const xpToNext1Pct = xpForReadiness(Math.min(100, Math.floor(readiness) + 1), difficulty) - xp;
  const totalHours = useMemo(() => activities.reduce((s, a) => s + (a.hours || 0), 0), [activities]);

  return (
    <div className="space-y-4">
      {/* readiness hero */}
      <div
        className="card p-5 relative overflow-hidden"
        style={{ animation: 'risefade 0.35s ease-out 0.05s both' }}
      >
        <div className="absolute -top-20 -right-20 w-52 h-52 rounded-full bg-brand-500/15 blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/40 mb-2">
            <GraduationCap className="w-3.5 h-3.5" /> College Readiness
          </div>
          <div className="flex items-end justify-between mb-3">
            <div>
              <div className="text-5xl font-black tracking-tight leading-none">
                <span className="bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
                  {readiness.toFixed(0)}
                </span>
                <span className="text-2xl text-white/30">%</span>
              </div>
              <div className="text-sm text-brand-400 font-bold mt-1">{rLabel}</div>
            </div>
            {college && (
              <div className="text-right max-w-[48%]">
                <div className="text-[10px] text-white/35">Target</div>
                <div className="text-sm font-bold leading-tight">{college.name}</div>
                <div className="text-[10px] text-white/30 mt-0.5">Selectivity {difficulty}/100</div>
              </div>
            )}
          </div>
          <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 via-brand-400 to-sky2-500 bar-fill"
              style={{ width: `${readiness}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] text-white/30">
            <span>Starts at 0 · climbs with XP</span>
            <span>{xp} XP</span>
          </div>
        </div>
      </div>

      {/* rank + xp */}
      <div className="grid grid-cols-2 gap-2.5 stagger">
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/35 mb-2">
            <Award className="w-3.5 h-3.5" /> Rank
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span
              className="w-2.5 h-2.5 rounded-full shadow-lg"
              style={{ background: rank.color, boxShadow: `0 0 8px ${rank.color}` }}
            />
            <span className="text-base font-extrabold" style={{ color: rank.color }}>{rank.name}</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bar-fill"
              style={{ width: `${rp * 100}%`, background: rank.color }}
            />
          </div>
          <p className="text-[10px] text-white/35 mt-1.5">
            {next ? `${xpToNextRank} XP → ${next.name}` : 'Top rank'}
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/35 mb-2">
            <Zap className="w-3.5 h-3.5" /> Total XP
          </div>
          <div className="text-2xl font-black leading-none">{xp}</div>
          <p className="text-[10px] text-white/35 mt-1.5">
            {xpToNext1Pct > 0 ? `+${xpToNext1Pct} XP → ${Math.floor(readiness) + 1}%` : 'Max reached'}
          </p>
        </div>
      </div>

      {/* quick stats */}
      <div className="grid grid-cols-3 gap-2 stagger">
        <StatPill icon={<CheckCircle2 className="w-3.5 h-3.5" />} value={activities.length} label="Activities" />
        <StatPill icon={<Target className="w-3.5 h-3.5" />} value={`${goals.filter((g) => g.completed).length}/${goals.length}`} label="Goals" />
        <StatPill icon={<Flame className="w-3.5 h-3.5" />} value={totalHours} label="Hours" />
      </div>

      {/* rank ladder */}
      <div className="card p-4" style={{ animation: 'risefade 0.35s ease-out 0.18s both' }}>
        <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/35 mb-3">
          <Trophy className="w-3.5 h-3.5" /> Rank ladder
        </div>
        <div className="flex justify-between gap-1">
          {RANKS.map((r, i) => {
            const reached = xp >= r.min;
            const isCurrent = rank.name === r.name;
            return (
              <div key={r.name} className="flex-1 text-center" style={{ animationDelay: `${i * 0.06}s` }}>
                <div
                  className="mx-auto w-7 h-7 rounded-full grid place-items-center text-[10px] font-black transition-all duration-300"
                  style={{
                    background: reached ? r.color : 'rgba(255,255,255,0.05)',
                    color: reached ? '#060d1f' : 'rgba(255,255,255,0.25)',
                    transform: isCurrent ? 'scale(1.25)' : 'scale(1)',
                    boxShadow: isCurrent ? `0 0 14px ${r.color}99` : 'none',
                  }}
                >
                  {r.icon}
                </div>
                <div
                  className="text-[9px] mt-1 font-bold"
                  style={{ color: reached ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)' }}
                >
                  {r.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* recent activities */}
      <div style={{ animation: 'risefade 0.35s ease-out 0.22s both' }}>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-extrabold">Recent activity</h2>
          <button onClick={() => setTab('goals')} className="text-[11px] text-brand-400 font-bold inline-flex items-center gap-0.5 hover:text-brand-300 transition-colors">
            All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        {activities.length === 0 ? (
          <button onClick={() => setTab('opportunities')} className="card-hover p-4 w-full text-left group">
            <Sparkles className="w-4 h-4 text-brand-400 mb-1.5" />
            <h3 className="font-bold text-sm">Log your first activity</h3>
            <p className="text-[11px] text-white/40 mt-0.5">Find an opportunity and tap "I'm doing this" to earn XP.</p>
            <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-400 group-hover:gap-2 transition-all">
              Discover <ArrowRight className="w-3 h-3" />
            </div>
          </button>
        ) : (
          <div className="space-y-2 stagger">
            {activities.map((a) => {
              const meta = a.category ? CATEGORY_META[a.category as keyof typeof CATEGORY_META] : null;
              return (
                <div key={a.id} className="card p-3 flex items-center gap-2.5">
                  <div className={`shrink-0 w-8 h-8 rounded-lg grid place-items-center ${meta?.bg || 'bg-white/5'} ${meta?.fg || 'text-white/50'}`}>
                    {meta?.icon || <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm leading-tight truncate">{a.title}</h4>
                    <p className="text-[10px] text-white/35 mt-0.5">{meta?.label || a.category} · +{a.xp_awarded} XP</p>
                  </div>
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* goals preview */}
      {goals.length > 0 && (
        <div style={{ animation: 'risefade 0.35s ease-out 0.26s both' }}>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-extrabold">Goals in progress</h2>
            <button onClick={() => setTab('goals')} className="text-[11px] text-brand-400 font-bold inline-flex items-center gap-0.5 hover:text-brand-300 transition-colors">
              Manage <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2 stagger">
            {goals.slice(0, 2).map((g) => {
              const pct = Math.min(100, (g.current_value / g.target_value) * 100);
              return (
                <div key={g.id} className="card p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-sm">{g.title}</h4>
                    <span className="text-[11px] text-white/40">{g.current_value}/{g.target_value}{g.unit ? ' ' + g.unit : ''}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div className="h-full rounded-full bg-brand-500 bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CTA */}
      <button
        onClick={() => setTab('opportunities')}
        className="btn-primary w-full py-3 text-sm font-bold"
        style={{ animation: 'risefade 0.35s ease-out 0.3s both' }}
      >
        <TrendingUp className="w-4 h-4" /> Find your next opportunity
      </button>
    </div>
  );
}

function StatPill({ icon, value, label }: { icon: React.ReactNode; value: number | string; label: string }) {
  return (
    <div className="card p-3 text-center">
      <div className="inline-flex text-brand-400 mb-1">{icon}</div>
      <div className="font-extrabold text-base leading-none">{value}</div>
      <div className="text-[9px] text-white/35 mt-1 uppercase tracking-wide">{label}</div>
    </div>
  );
}
