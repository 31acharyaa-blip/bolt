// XP / rank / readiness engine
// Readiness starts at 0 and climbs with XP, but harder colleges require more
// XP per percentage point — so a student targeting MIT needs vastly more XP to
// reach the same readiness % than one targeting a local university.

export interface RankTier {
  name: string;
  min: number; // min XP
  color: string;
  icon: string; // short emoji/mark for badge — kept textual, not in UI text
  blurb: string;
}

// Ranks get richer / rarer as XP grows. Thresholds tuned so a serious student
// progresses from Seeker -> Scholar over a term of activity.
export const RANKS: RankTier[] = [
  { name: 'Seeker', min: 0, color: '#94a3b8', icon: '◐', blurb: 'Just starting your journey.' },
  { name: 'Explorer', min: 120, color: '#38bdf8', icon: '◑', blurb: 'Trying new opportunities.' },
  { name: 'Builder', min: 320, color: '#15b06a', icon: '◓', blurb: 'Building real skills.' },
  { name: 'Achiever', min: 640, color: '#fbbf24', icon: '◔', blurb: 'Stacking concrete wins.' },
  { name: 'Scholar', min: 1100, color: '#f97316', icon: '●', blurb: 'A standout applicant.' },
  { name: 'Laureate', min: 1800, color: '#f43f5e', icon: '★', blurb: 'Elite, college-ready profile.' },
];

export function rankForXp(xp: number): RankTier {
  let r = RANKS[0];
  for (const t of RANKS) if (xp >= t.min) r = t;
  return r;
}

export function nextRank(xp: number): RankTier | null {
  for (const t of RANKS) if (t.min > xp) return t;
  return null;
}

export function rankProgress(xp: number): number {
  // 0..1 toward next rank
  const cur = rankForXp(xp);
  const next = nextRank(xp);
  if (!next) return 1;
  const span = next.min - cur.min;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (xp - cur.min) / span));
}

// Readiness formula.
// Base cost: 18 XP per 1% readiness at the easiest college (difficulty 20).
// Cost scales linearly with difficulty, so harder colleges need more XP per %.
//
//   xpNeededForPercent(p, difficulty) = 18 * (difficulty/20) * p
//
// e.g. at MIT (difficulty 100): 90 XP per 1%  => 9000 XP to reach 100%.
//      at Far-Western Uni (difficulty 30): 27 XP per 1%.
//
// We solve for the inverse: given xp + difficulty, return percent 0..100.
export function readinessPercent(xp: number, difficulty: number): number {
  const costPerPct = (Math.max(20, difficulty) / 20) * 18;
  if (costPerPct <= 0) return 0;
  const pct = xp / costPerPct;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}

export function xpForReadiness(percent: number, difficulty: number): number {
  const costPerPct = (Math.max(20, difficulty) / 20) * 18;
  return Math.round(costPerPct * percent);
}

export function readinessLabel(pct: number): string {
  if (pct >= 90) return 'Application-ready';
  if (pct >= 70) return 'Strong applicant';
  if (pct >= 45) return 'Building momentum';
  if (pct >= 20) return 'Getting started';
  return 'Early stage';
}

// XP value awarded when logging an activity of a given category.
export function xpForCategory(category: string | null, difficulty?: string | null): number {
  const d = (difficulty || 'intermediate').toLowerCase();
  const dBonus = d === 'advanced' ? 60 : d === 'intermediate' ? 30 : 15;
  const base: Record<string, number> = {
    competition: 80,
    leadership: 110,
    internship: 120,
    research: 110,
    volunteering: 50,
    club: 35,
    workshop: 40,
    event: 45,
  };
  return (base[category || ''] ?? 40) + dBonus;
}
