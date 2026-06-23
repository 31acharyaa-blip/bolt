import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Goal, Activity, OpportunityCategory } from '../types';
import { xpForCategory } from '../lib/engine';
import { CATEGORY_META } from '../lib/categoryMeta';
import {
  Plus, Target, X, CheckCircle2, Circle, Trash2, Loader2,
  TrendingUp, Clock, Award, Flag, Save,
} from 'lucide-react';

const GOAL_TEMPLATES: { title: string; category: string; target: number; unit: string }[] = [
  { title: 'Volunteer hours', category: 'volunteering', target: 50, unit: 'hours' },
  { title: 'Competitions entered', category: 'competition', target: 3, unit: '' },
  { title: 'Competitions won', category: 'competition', target: 1, unit: '' },
  { title: 'Leadership role held', category: 'leadership', target: 1, unit: '' },
  { title: 'Internship completed', category: 'internship', target: 1, unit: '' },
  { title: 'Research project', category: 'research', target: 1, unit: '' },
  { title: 'Workshops attended', category: 'workshop', target: 4, unit: '' },
  { title: 'Clubs joined', category: 'club', target: 2, unit: '' },
];

export function GoalsScreen() {
  const { profile, addXp } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!profile) return;
    Promise.all([
      supabase.from('goals').select('*').eq('user_id', profile.user_id).order('created_at', { ascending: false }),
      supabase.from('activities').select('*').eq('user_id', profile.user_id).order('created_at', { ascending: false }),
    ]).then(([g, a]) => {
      setGoals((g.data || []) as Goal[]);
      setActivities((a.data || []) as Activity[]);
      setLoading(false);
    });
  }, [profile, refreshKey]);

  const totalXp    = useMemo(() => activities.reduce((s, a) => s + a.xp_awarded, 0), [activities]);
  const totalHours = useMemo(() => activities.reduce((s, a) => s + (a.hours || 0), 0), [activities]);

  const createGoal = async (t: typeof GOAL_TEMPLATES[number]) => {
    if (!profile) return;
    await supabase.from('goals').insert({
      user_id: profile.user_id, title: t.title, category: t.category,
      target_value: t.target, current_value: 0, unit: t.unit,
    });
    setShowNew(false);
    setRefreshKey((k) => k + 1);
  };

  const deleteGoal = async (id: string) => {
    await supabase.from('goals').delete().eq('id', id);
    setRefreshKey((k) => k + 1);
  };

  const incrementGoal = async (g: Goal, delta: number) => {
    const newVal = Math.max(0, g.current_value + delta);
    await supabase.from('goals').update({ current_value: newVal, completed: newVal >= g.target_value }).eq('id', g.id);
    setRefreshKey((k) => k + 1);
  };

  const deleteActivity = async (id: string, xp: number) => {
    await supabase.from('activities').delete().eq('id', id);
    await addXp(-xp);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="space-y-4 animate-risefade">
      <div style={{ animation: 'risefade 0.3s ease-out both' }}>
        <h1 className="text-xl font-extrabold tracking-tight">Extracurriculars & Goals</h1>
        <p className="text-white/40 text-xs mt-0.5">Build the profile colleges want to see.</p>
      </div>

      {/* summary */}
      <div className="grid grid-cols-3 gap-2 stagger">
        <SummaryPill icon={<Award className="w-3.5 h-3.5" />} value={totalXp}    label="XP" />
        <SummaryPill icon={<Clock className="w-3.5 h-3.5" />} value={totalHours} label="Hours" />
        <SummaryPill icon={<Target className="w-3.5 h-3.5" />} value={goals.filter((g) => g.completed).length} label="Done" />
      </div>

      {/* action buttons */}
      <div className="grid grid-cols-2 gap-2" style={{ animation: 'risefade 0.3s ease-out 0.1s both' }}>
        <button onClick={() => setShowNew(true)} className="btn-ghost py-2.5 text-sm">
          <Plus className="w-4 h-4" /> Set a goal
        </button>
        <button onClick={() => setShowLog(true)} className="btn-primary py-2.5 text-sm">
          <CheckCircle2 className="w-4 h-4" /> Log activity
        </button>
      </div>

      {/* goals list */}
      <section style={{ animation: 'risefade 0.3s ease-out 0.14s both' }}>
        <h2 className="section-title mb-2.5">Goals</h2>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-white/30" /></div>
        ) : goals.length === 0 ? (
          <div className="card p-5 text-center">
            <Target className="w-7 h-7 mx-auto text-white/20 mb-2" />
            <p className="text-sm text-white/45">No goals yet. Set one to track your targets.</p>
          </div>
        ) : (
          <div className="space-y-2 stagger">
            {goals.map((g) => (
              <GoalRow key={g.id} g={g} onIncrement={incrementGoal} onDelete={deleteGoal} />
            ))}
          </div>
        )}
      </section>

      {/* activity log */}
      <section style={{ animation: 'risefade 0.3s ease-out 0.18s both' }}>
        <h2 className="section-title mb-2.5">Activity log</h2>
        {activities.length === 0 ? (
          <div className="card p-5 text-center">
            <CheckCircle2 className="w-7 h-7 mx-auto text-white/20 mb-2" />
            <p className="text-sm text-white/45">No activities logged yet.</p>
          </div>
        ) : (
          <div className="space-y-2 stagger">
            {activities.map((a) => {
              const meta = a.category ? CATEGORY_META[a.category as OpportunityCategory] : null;
              return (
                <div key={a.id} className="card p-3 flex items-center gap-2.5 hover:bg-white/[0.06] transition-colors">
                  <div className={`shrink-0 w-8 h-8 rounded-lg grid place-items-center ${meta?.bg || 'bg-white/5'} ${meta?.fg || 'text-white/50'}`}>
                    {meta?.icon || <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm leading-tight">{a.title}</h4>
                    <div className="flex items-center gap-2 text-[10px] text-white/35 mt-0.5">
                      <span>{a.date_done}</span>
                      {a.hours > 0 && <span>· {a.hours}h</span>}
                      <span className="text-brand-400 font-bold">+{a.xp_awarded} XP</span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteActivity(a.id, a.xp_awarded)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-white/25 hover:text-rose-300 transition-all active:scale-90"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showNew && (
        <NewGoalModal templates={GOAL_TEMPLATES} onClose={() => setShowNew(false)} onCreate={createGoal} />
      )}
      {showLog && (
        <LogActivityModal
          onClose={() => setShowLog(false)}
          onLogged={() => { setShowLog(false); setRefreshKey((k) => k + 1); }}
        />
      )}
    </div>
  );
}

function GoalRow({ g, onIncrement, onDelete }: {
  g: Goal; onIncrement: (g: Goal, d: number) => void; onDelete: (id: string) => void;
}) {
  const pct = Math.min(100, (g.current_value / g.target_value) * 100);
  const meta = g.category ? CATEGORY_META[g.category as OpportunityCategory] : null;
  return (
    <div className={`card p-3.5 transition-all duration-200 ${g.completed ? 'border-brand-500/25 bg-brand-500/5' : ''}`}>
      <div className="flex items-start gap-2.5">
        <button onClick={() => onIncrement(g, g.completed ? -1 : 1)} className="mt-0.5 active:scale-90 transition-transform">
          {g.completed
            ? <CheckCircle2 className="w-4.5 h-4.5 text-brand-400" style={{ animation: 'pop 0.25s ease-out' }} />
            : <Circle className="w-4.5 h-4.5 text-white/25 hover:text-white/60 transition-colors" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1.5">
            {meta && <span className={`chip ${meta.bg} ${meta.fg} !py-0.5 !px-2 text-[10px]`}>{meta.label}</span>}
            <h4 className={`font-bold text-sm ${g.completed ? 'line-through text-white/40' : ''}`}>{g.title}</h4>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden flex-1">
              <div
                className={`h-full rounded-full bar-fill ${g.completed ? 'bg-brand-400' : 'bg-brand-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[10px] text-white/40 font-bold whitespace-nowrap">
              {g.current_value}/{g.target_value}{g.unit ? ` ${g.unit}` : ''}
            </span>
          </div>
        </div>
        <button
          onClick={() => onDelete(g.id)}
          className="p-1 rounded-lg hover:bg-rose-500/10 text-white/25 hover:text-rose-300 transition-all active:scale-90"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {!g.completed && g.target_value > 1 && (
        <button
          onClick={() => onIncrement(g, 1)}
          className="mt-2 w-full py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white text-xs font-bold flex items-center justify-center gap-1 transition-all active:scale-[0.98]"
        >
          <Plus className="w-3 h-3" /> +1 {g.unit || 'progress'}
        </button>
      )}
    </div>
  );
}

function SummaryPill({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="card p-3 text-center">
      <div className="inline-flex text-brand-400 mb-1">{icon}</div>
      <div className="font-extrabold text-base leading-none">{value}</div>
      <div className="text-[9px] text-white/35 mt-1 uppercase tracking-wide">{label}</div>
    </div>
  );
}

function NewGoalModal({ templates, onClose, onCreate }: {
  templates: typeof GOAL_TEMPLATES;
  onClose: () => void;
  onCreate: (t: typeof GOAL_TEMPLATES[number]) => void;
}) {
  const [custom, setCustom] = useState('');
  const [customTarget, setCustomTarget] = useState(1);
  const [customUnit, setCustomUnit] = useState('');
  const [customCat, setCustomCat] = useState<OpportunityCategory>('leadership');

  return (
    <Modal title="Set a goal" onClose={onClose}>
      <div>
        <div className="section-title mb-2">Quick templates</div>
        <div className="space-y-1.5 stagger">
          {templates.map((t) => (
            <button
              key={t.title}
              onClick={() => onCreate(t)}
              className="w-full text-left p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]
                         hover:border-brand-400/35 hover:bg-white/[0.08] transition-all flex items-center gap-2.5 active:scale-[0.98]"
            >
              <Flag className="w-3.5 h-3.5 text-white/35" />
              <span className="font-semibold text-sm flex-1">{t.title}</span>
              <span className="text-[10px] text-white/35">×{t.target}{t.unit ? ' ' + t.unit : ''}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="section-title mb-2">Custom goal</div>
        <label className="text-xs text-white/45">Title</label>
        <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. Publish 1 research paper" className="field mt-1 mb-3 text-sm" />
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <label className="text-xs text-white/45">Target</label>
            <input type="number" min={1} value={customTarget} onChange={(e) => setCustomTarget(Math.max(1, +e.target.value))} className="field mt-1 text-sm" />
          </div>
          <div>
            <label className="text-xs text-white/45">Unit</label>
            <input value={customUnit} onChange={(e) => setCustomUnit(e.target.value)} placeholder="hours…" className="field mt-1 text-sm" />
          </div>
        </div>
        <label className="text-xs text-white/45">Category</label>
        <div className="flex flex-wrap gap-1 mt-1 mb-3">
          {(Object.keys(CATEGORY_META) as OpportunityCategory[]).map((c) => (
            <button key={c} onClick={() => setCustomCat(c)} className={`chip ${customCat === c ? 'bg-brand-500 text-white' : 'bg-white/[0.05] text-white/60'}`}>
              {CATEGORY_META[c].label}
            </button>
          ))}
        </div>
        <button
          onClick={() => onCreate({ title: custom || 'Custom goal', category: customCat, target: customTarget, unit: customUnit })}
          disabled={!custom}
          className="btn-primary w-full py-2.5 text-sm"
        >
          <Save className="w-3.5 h-3.5" /> Create goal
        </button>
      </div>
    </Modal>
  );
}

function LogActivityModal({ onClose, onLogged }: { onClose: () => void; onLogged: () => void }) {
  const { profile, addXp } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<OpportunityCategory>('volunteering');
  const [hours, setHours] = useState(0);
  const [outcome, setOutcome] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [linkGoalId, setLinkGoalId] = useState<string | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    if (!profile) return;
    supabase.from('goals').select('*').eq('user_id', profile.user_id).eq('completed', false)
      .then(({ data }) => setGoals((data || []) as Goal[]));
  }, [profile]);

  const xp = xpForCategory(category, 'intermediate');

  const submit = async () => {
    if (!profile || !title.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('activities').insert({
      user_id: profile.user_id, title: title.trim(), category, date_done: date,
      hours, outcome: outcome || null, goal_id: linkGoalId, xp_awarded: xp,
    });
    if (!error) {
      await addXp(xp);
      if (linkGoalId) {
        const g = goals.find((x) => x.id === linkGoalId);
        if (g) {
          const newVal = g.current_value + (hours > 0 ? hours : 1);
          await supabase.from('goals').update({ current_value: newVal, completed: newVal >= g.target_value }).eq('id', g.id);
        }
      }
    }
    setSaving(false);
    onLogged();
  };

  return (
    <Modal title="Log an activity" onClose={onClose}>
      <div>
        <label className="text-xs text-white/45">What did you do?</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Taught math at local school" className="field mt-1 text-sm" autoFocus />
      </div>
      <div>
        <label className="text-xs text-white/45">Category</label>
        <div className="flex flex-wrap gap-1 mt-1">
          {(Object.keys(CATEGORY_META) as OpportunityCategory[]).map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`chip ${category === c ? 'bg-brand-500 text-white' : 'bg-white/[0.05] text-white/60'}`}>
              {CATEGORY_META[c].label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-white/45">Hours</label>
          <input type="number" min={0} step={0.5} value={hours} onChange={(e) => setHours(+e.target.value)} className="field mt-1 text-sm" />
        </div>
        <div>
          <label className="text-xs text-white/45">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field mt-1 text-sm" />
        </div>
      </div>
      <div>
        <label className="text-xs text-white/45">Outcome (optional)</label>
        <input value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="e.g. Won 2nd place" className="field mt-1 text-sm" />
      </div>
      {goals.length > 0 && (
        <div>
          <label className="text-xs text-white/45">Link to goal</label>
          <select value={linkGoalId || ''} onChange={(e) => setLinkGoalId(e.target.value || null)} className="field mt-1 text-sm">
            <option value="">No goal</option>
            {goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
        </div>
      )}
      <div className="flex items-center justify-between p-3 rounded-xl bg-brand-500/10 border border-brand-500/20">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-sm font-bold text-brand-400">Will earn</span>
        </div>
        <span className="font-extrabold text-brand-400 text-base">+{xp} XP</span>
      </div>
      <button onClick={submit} disabled={!title.trim() || saving} className="btn-primary w-full py-2.5 text-sm">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> Add activity · +{xp} XP</>}
      </button>
    </Modal>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" style={{ animation: 'risefade 0.2s ease-out both' }} />
      <div
        className="relative w-full sm:max-w-md bg-ink-900/95 border border-white/10 rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto"
        style={{ animation: 'risefade 0.25s ease-out both' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-white/[0.07] bg-ink-900/90 backdrop-blur z-10">
          <h3 className="font-extrabold">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors active:scale-90">
            <X className="w-4.5 h-4.5 text-white/50" />
          </button>
        </div>
        <div className="p-4 space-y-4">{children}</div>
      </div>
    </div>
  );
}
