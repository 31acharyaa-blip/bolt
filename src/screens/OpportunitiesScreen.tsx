import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { Opportunity, OpportunityCategory } from '../types';
import { distanceKm, matchScore } from '../lib/distance';
import { xpForCategory } from '../lib/engine';
import { CATEGORY_META } from '../lib/categoryMeta';
import {
  Search, MapPin, Calendar, Coins, X, Clock, ExternalLink, ListChecks,
  Sparkles, GraduationCap, CheckCircle2, Loader2, Award, Filter, ArrowRight,
} from 'lucide-react';

const CATEGORIES: (OpportunityCategory | 'all')[] = [
  'all', 'competition', 'volunteering', 'leadership', 'internship', 'workshop', 'research', 'club', 'event',
];

const INTEREST_CATEGORY_MAP: Record<string, string[]> = {
  Technology: ['competition', 'internship', 'workshop', 'club', 'event'],
  Robotics: ['competition', 'club'],
  Climate: ['volunteering', 'event', 'research'],
  Health: ['volunteering', 'research', 'internship'],
  Education: ['volunteering', 'leadership'],
  Entrepreneurship: ['workshop', 'event', 'leadership'],
  Arts: ['club', 'event', 'competition'],
  Music: ['club', 'event', 'competition'],
  Sports: ['event', 'club', 'competition'],
  Debate: ['club', 'competition'],
  Writing: ['research', 'club', 'event'],
  Mathematics: ['competition', 'research'],
  Physics: ['competition', 'research'],
  'Public Service': ['volunteering', 'leadership'],
  Research: ['research', 'internship'],
  'Social Work': ['volunteering', 'leadership'],
  Media: ['event', 'club'],
  Finance: ['workshop', 'internship'],
  Agriculture: ['volunteering', 'research'],
};

export function OpportunitiesScreen() {
  const { profile, addXp } = useAuth();
  const [all, setAll] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<OpportunityCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [sort, setSort] = useState<'match' | 'deadline' | 'distance'>('match');
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase
      .from('opportunities')
      .select('*')
      .order('last_updated', { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error(error);
        setAll((data || []) as Opportunity[]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const pInterests = profile?.interests || [];
    const pSkill = profile?.skill_level || 'beginner';
    const pDistrict = profile?.district || null;

    const scored = all
      .filter((o) => (cat === 'all' ? true : o.category === cat))
      .filter((o) => (search
        ? o.title.toLowerCase().includes(search.toLowerCase()) ||
          (o.organization || '').toLowerCase().includes(search.toLowerCase())
        : true))
      .filter((o) => (freeOnly ? o.is_free : true))
      .map((o) => ({
        o,
        match: matchScore({
          interests: pInterests, skillLevel: pSkill, district: pDistrict,
          opportunity: o, interestCategoryMap: INTEREST_CATEGORY_MAP,
        }),
        dist: distanceKm(pDistrict, o.district),
      }));

    const sorted = [...scored];
    if (sort === 'match')    sorted.sort((a, b) => b.match - a.match);
    if (sort === 'deadline') sorted.sort((a, b) => (a.o.deadline || '9999') < (b.o.deadline || '9999') ? -1 : 1);
    if (sort === 'distance') sorted.sort((a, b) => (a.dist ?? 9999) - (b.dist ?? 9999));
    return sorted;
  }, [all, cat, search, freeOnly, sort, profile]);

  const logActivity = async (o: Opportunity) => {
    if (!profile) return;
    const xp = xpForCategory(o.category, o.difficulty);
    const { error } = await supabase.from('activities').insert({
      title: o.title,
      category: o.category,
      opportunity_id: o.id,
      skills_gained: o.skills_gained || [],
      outcome: 'Marked as applied/in-progress',
      xp_awarded: xp,
    });
    if (!error) {
      await addXp(xp);
      setAppliedIds((prev) => new Set(prev).add(o.id));
    }
  };

  return (
    <div className="animate-risefade">
      {/* header */}
      <div className="mb-4" style={{ animation: 'risefade 0.3s ease-out both' }}>
        <h1 className="text-xl font-extrabold tracking-tight">Discover opportunities</h1>
        <p className="text-white/40 text-xs mt-0.5">Curated & auto-updated from official Nepal sources.</p>
      </div>

      {/* search */}
      <div className="relative mb-3" style={{ animation: 'risefade 0.3s ease-out 0.05s both' }}>
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search competitions, programs…"
          className="field pl-10 text-sm"
        />
      </div>

      {/* category chips */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-2 -mx-4 px-4 mb-2"
        style={{ scrollbarWidth: 'none', animation: 'risefade 0.3s ease-out 0.08s both' }}
      >
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`chip whitespace-nowrap transition-all duration-150 ${
              cat === c
                ? 'bg-brand-500 text-white scale-105 shadow-glow'
                : 'bg-white/[0.05] text-white/60 hover:bg-white/10 hover:text-white/90'
            }`}
          >
            {c === 'all' ? 'All' : CATEGORY_META[c as OpportunityCategory].label}
          </button>
        ))}
      </div>

      {/* filter + sort */}
      <div
        className="flex items-center gap-2 mb-4"
        style={{ animation: 'risefade 0.3s ease-out 0.11s both' }}
      >
        <button
          onClick={() => setFreeOnly((v) => !v)}
          className={`chip transition-all duration-150 ${
            freeOnly ? 'bg-brand-500 text-white' : 'bg-white/[0.05] text-white/60 hover:bg-white/10'
          }`}
        >
          <Filter className="w-3 h-3" /> Free
        </button>
        <div className="ml-auto flex items-center gap-0.5">
          {(['match', 'deadline', 'distance'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all duration-150 ${
                sort === s ? 'bg-white/12 text-white' : 'text-white/35 hover:text-white/60'
              }`}
            >
              {s === 'match' ? 'Best fit' : s === 'deadline' ? 'Deadline' : 'Distance'}
            </button>
          ))}
        </div>
      </div>

      {/* list */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-5 h-5 animate-spin text-white/30" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30 animate-risefade">
          <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No opportunities match these filters.</p>
        </div>
      ) : (
        <div className="space-y-2.5 stagger">
          {filtered.map(({ o, match, dist }) => (
            <OpportunityCard
              key={o.id}
              o={o}
              match={sort === 'match' ? match : undefined}
              dist={dist}
              applied={appliedIds.has(o.id)}
              onOpen={() => setSelected(o)}
            />
          ))}
        </div>
      )}

      {selected && (
        <OpportunityModal
          o={selected}
          dist={distanceKm(profile?.district || null, selected.district)}
          applied={appliedIds.has(selected.id)}
          onClose={() => setSelected(null)}
          onLogActivity={() => logActivity(selected)}
        />
      )}
    </div>
  );
}

function OpportunityCard({
  o, match, dist, applied, onOpen,
}: {
  o: Opportunity; match?: number; dist: number | null; applied: boolean; onOpen: () => void;
}) {
  const meta = CATEGORY_META[o.category as OpportunityCategory] || CATEGORY_META.event;
  const daysLeft = o.deadline ? daysUntil(o.deadline) : null;

  return (
    <button
      onClick={onOpen}
      className="card-hover p-3.5 text-left w-full group"
    >
      <div className="flex items-start gap-3">
        <div
          className={`shrink-0 w-10 h-10 rounded-xl grid place-items-center ${meta.bg} ${meta.fg}
                      group-hover:scale-110 transition-transform duration-200`}
        >
          {meta.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className={`chip ${meta.bg} ${meta.fg} !py-0.5 !px-2 text-[10px]`}>{meta.label}</span>
            {applied && (
              <CheckCircle2
                className="w-3.5 h-3.5 text-brand-400"
                style={{ animation: 'pop 0.25s ease-out' }}
              />
            )}
          </div>
          <h3 className="font-bold text-sm leading-snug group-hover:text-brand-300 transition-colors duration-150 line-clamp-2">
            {o.title}
          </h3>
          {o.organization && (
            <p className="text-[11px] text-white/35 mt-0.5 truncate">{o.organization}</p>
          )}
        </div>
        {match !== undefined && (
          <div className="text-right shrink-0">
            <div className="text-[9px] text-white/35">match</div>
            <div className="font-extrabold text-sm text-brand-300">{Math.round(match * 100)}%</div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-[10px] text-white/45">
        {(o.location || o.district) && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-2.5 h-2.5" />
            {o.district || o.location}
            {dist !== null && <span className="text-white/25">· {dist} km</span>}
          </span>
        )}
        {daysLeft !== null && (
          <span className={`inline-flex items-center gap-1 ${daysLeft < 14 ? 'text-accent-500' : ''}`}>
            <Calendar className="w-2.5 h-2.5" />
            {daysLeft < 0 ? 'Closed' : daysLeft === 0 ? 'Today' : `${daysLeft}d left`}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Coins className="w-2.5 h-2.5" />
          {o.is_free ? 'Free' : `Rs ${o.cost_npr}`}
        </span>
      </div>
    </button>
  );
}

function OpportunityModal({
  o, dist, applied, onClose, onLogActivity,
}: {
  o: Opportunity; dist: number | null; applied: boolean; onClose: () => void; onLogActivity: () => void;
}) {
  const meta = CATEGORY_META[o.category as OpportunityCategory] || CATEGORY_META.event;
  const daysLeft = o.deadline ? daysUntil(o.deadline) : null;
  const [logging, setLogging] = useState(false);

  const handleLog = async () => {
    setLogging(true);
    await onLogActivity();
    setLogging(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" style={{ animation: 'risefade 0.2s ease-out both' }} />
      <div
        className="relative w-full sm:max-w-lg bg-ink-900/95 border border-white/10
                   rounded-t-3xl sm:rounded-3xl max-h-[88vh] overflow-y-auto"
        style={{ animation: 'risefade 0.25s ease-out both' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="sticky top-0 z-10 bg-ink-900/95 backdrop-blur px-5 pt-5 pb-3 border-b border-white/[0.07]">
          <div className="flex items-center justify-between mb-2.5">
            <span className={`chip ${meta.bg} ${meta.fg}`}>{meta.label}</span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors active:scale-90"
            >
              <X className="w-4.5 h-4.5 text-white/50" />
            </button>
          </div>
          <h2 className="text-lg font-extrabold leading-tight pr-2">{o.title}</h2>
          {o.organization && <p className="text-xs text-white/45 mt-0.5">{o.organization}</p>}
        </div>

        <div className="p-4 space-y-4">
          {/* key facts */}
          <div className="grid grid-cols-2 gap-2 stagger">
            <Fact icon={<MapPin className="w-3.5 h-3.5" />} label="Location"
              value={o.location || o.district || '—'}
              sub={dist !== null ? `${dist} km away` : undefined} />
            <Fact icon={<Calendar className="w-3.5 h-3.5" />} label="Deadline"
              value={o.deadline ? formatDate(o.deadline) : 'Rolling'}
              sub={daysLeft !== null && daysLeft >= 0 ? `${daysLeft}d left` : undefined}
              valueClass={daysLeft !== null && daysLeft < 14 ? 'text-accent-500' : ''} />
            <Fact icon={<Coins className="w-3.5 h-3.5" />} label="Cost"
              value={o.is_free ? 'Free' : `Rs ${o.cost_npr}`} />
            <Fact icon={<Clock className="w-3.5 h-3.5" />} label="Duration"
              value={o.duration || '—'} />
          </div>

          {o.description && (
            <Section icon={<Sparkles className="w-3.5 h-3.5" />} title="About">
              <p className="text-sm text-white/65 leading-relaxed">{o.description}</p>
            </Section>
          )}

          {o.eligibility && (
            <Section icon={<GraduationCap className="w-3.5 h-3.5" />} title="Eligibility">
              <p className="text-sm text-white/65 leading-relaxed">{o.eligibility}</p>
            </Section>
          )}

          {o.benefits && (
            <Section icon={<Award className="w-3.5 h-3.5" />} title="Benefits & skills">
              <p className="text-sm text-white/65 leading-relaxed">{o.benefits}</p>
              {o.skills_gained && o.skills_gained.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {o.skills_gained.map((s) => (
                    <span key={s} className="chip bg-white/[0.06] text-white/65 !py-0.5">{s}</span>
                  ))}
                </div>
              )}
            </Section>
          )}

          {o.application_requirements && (
            <Section icon={<ListChecks className="w-3.5 h-3.5" />} title="Application requirements">
              <p className="text-sm text-white/65 leading-relaxed whitespace-pre-line">{o.application_requirements}</p>
            </Section>
          )}

          {o.preparation_steps && (
            <Section icon={<CheckCircle2 className="w-3.5 h-3.5" />} title="Preparation steps">
              <p className="text-sm text-white/65 leading-relaxed whitespace-pre-line">{o.preparation_steps}</p>
            </Section>
          )}

          {o.resources && o.resources.length > 0 && (
            <Section icon={<ExternalLink className="w-3.5 h-3.5" />} title="Resources">
              <div className="space-y-1.5">
                {o.resources.map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04]
                               hover:bg-white/[0.09] transition-all border border-white/[0.07]
                               hover:border-brand-400/30 group"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-brand-300 shrink-0 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-semibold truncate">{r.label}</span>
                  </a>
                ))}
              </div>
            </Section>
          )}

          {o.source_url && (
            <a
              href={o.source_url}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-brand-300/60 hover:text-brand-300 inline-flex items-center gap-1 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              {new URL(o.source_url).hostname}
            </a>
          )}
        </div>

        {/* sticky CTA */}
        <div className="sticky bottom-0 bg-ink-900/95 backdrop-blur border-t border-white/[0.07] p-4">
          <button
            onClick={handleLog}
            disabled={applied || logging}
            className={`btn w-full py-2.5 text-sm font-bold transition-all duration-150 ${
              applied
                ? 'bg-brand-500/15 text-brand-300 border border-brand-500/25'
                : 'bg-brand-500 hover:bg-brand-400 text-white shadow-glow hover:-translate-y-px active:translate-y-0'
            }`}
          >
            {logging ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : applied ? (
              <><CheckCircle2 className="w-4 h-4" /> Added to activities</>
            ) : (
              <>I'm doing this <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Fact({ icon, label, value, sub, valueClass }: {
  icon: React.ReactNode; label: string; value: string; sub?: string; valueClass?: string;
}) {
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/[0.07] p-2.5 hover:bg-white/[0.07] transition-colors">
      <div className="flex items-center gap-1 text-white/35 text-[10px] mb-1">{icon} {label}</div>
      <div className={`font-bold text-sm ${valueClass || ''}`}>{value}</div>
      {sub && <div className="text-[10px] text-white/35 mt-0.5">{sub}</div>}
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-white/40 text-[10px] font-extrabold uppercase tracking-widest mb-2">
        {icon} {title}
      </div>
      {children}
    </div>
  );
}

function daysUntil(dateStr: string) {
  return Math.ceil((new Date(dateStr + 'T23:59:59').getTime() - Date.now()) / 86400000);
}
function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}
