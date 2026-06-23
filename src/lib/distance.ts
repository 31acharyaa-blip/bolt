// Approximate straight-line distance (km) between two Nepal districts using a
// small coordinate table. Used only for the "distance from student" UX; it's
// intentionally coarse. Opportunities marked Nationwide/Online show no distance.

const COORDS: Record<string, [number, number]> = {
  Kathmandu: [27.7172, 85.324],
  Lalitpur: [27.6588, 85.3247],
  Bhaktapur: [27.671, 85.4298],
  Kavrepalanchok: [27.6506, 85.5469],
  Kaski: [28.2096, 83.9856],
  Pokhara: [28.2096, 83.9856],
  Chitwan: [27.5291, 84.3542],
  Morang: [26.483, 87.283],
  Biratnagar: [26.4525, 87.2718],
  Parsa: [27.0, 84.0],
  Birgunj: [27.0104, 84.8822],
  Rupandehi: [27.483, 83.45],
  Butwal: [27.7006, 83.4484],
  Sunsari: [26.873, 87.171],
  Dharan: [26.812, 87.2836],
  Banke: [28.091, 81.617],
  Nepalgunj: [28.05, 81.6169],
  Makwanpur: [27.417, 85.033],
  Hetauda: [27.417, 85.033],
};

function haversine(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLon = ((b[1] - a[1]) * Math.PI) / 180;
  const la1 = (a[0] * Math.PI) / 180;
  const la2 = (b[0] * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function distanceKm(fromDistrict: string | null, toDistrict: string | null): number | null {
  if (!fromDistrict || !toDistrict) return null;
  const a = COORDS[fromDistrict];
  const b = COORDS[toDistrict];
  if (!a || !b) return null;
  return Math.round(haversine(a, b));
}

// Scoring for personalized recommendations (0..1) given a profile snapshot and
// an opportunity. Weights: skill match 0.4, interest match 0.3, category fit
// 0.1, distance 0.1, difficulty fit 0.1.
export function matchScore(opts: {
  interests: string[];
  skillLevel: string;
  district: string | null;
  opportunity: {
    skills_gained: string[] | null;
    difficulty: string | null;
    district: string | null;
    category: string;
  };
  interestCategoryMap?: Record<string, string[]>;
}): number {
  const { interests, skillLevel, district, opportunity } = opts;

  // skill match
  const skills = (opportunity.skills_gained || []).map((s) => s.toLowerCase());
  const interestHits = interests.filter((i) =>
    skills.includes(i.toLowerCase()),
  ).length;
  const skillScore = skills.length ? Math.min(1, interestHits / Math.max(1, skills.length)) : 0.3;

  // interest match via category map fallback
  let catScore = 0.5;
  if (opts.interestCategoryMap) {
    const wantedCats = new Set<string>();
    interests.forEach((i) => {
      (opts.interestCategoryMap?.[i] || []).forEach((c) => wantedCats.add(c));
    });
    catScore = wantedCats.size === 0 ? 0.4 : wantedCats.has(opportunity.category) ? 1 : 0.2;
  }

  // difficulty fit: advanced students like advanced opps; beginners like beginner
  const d = opportunity.difficulty || 'intermediate';
  const lvlMap: Record<string, number> = { beginner: 0, intermediate: 0.5, advanced: 1 };
  const studentLvl = lvlMap[skillLevel] ?? 0.5;
  const oppLvl = lvlMap[d] ?? 0.5;
  const diffScore = 1 - Math.abs(studentLvl - oppLvl);

  // distance
  let distScore = 0.5;
  const dKm = distanceKm(district, opportunity.district);
  if (opportunity.district === null) distScore = 0.6; // online/nationwide
  else if (dKm === null) distScore = 0.5;
  else distScore = Math.max(0, 1 - dKm / 600);

  return Math.round(
    (skillScore * 0.4 + catScore * 0.3 + diffScore * 0.1 + distScore * 0.1 + skillScore * 0.1) * 100,
  ) / 100;
}
