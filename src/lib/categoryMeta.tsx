import type { OpportunityCategory } from '../types';
import {
  Trophy, HeartHandshake, Flag, Briefcase, Wrench, FlaskConical, Users, CalendarDays,
} from 'lucide-react';

interface Meta {
  label: string;
  icon: React.ReactNode;
  bg: string;
  fg: string;
}

export const CATEGORY_META: Record<OpportunityCategory, Meta> = {
  competition: { label: 'Competition', icon: <Trophy className="w-5 h-5" />, bg: 'bg-accent-500/15', fg: 'text-accent-500' },
  volunteering: { label: 'Volunteering', icon: <HeartHandshake className="w-5 h-5" />, bg: 'bg-brand-500/15', fg: 'text-brand-300' },
  leadership: { label: 'Leadership', icon: <Flag className="w-5 h-5" />, bg: 'bg-rose-500/15', fg: 'text-rose-300' },
  internship: { label: 'Internship', icon: <Briefcase className="w-5 h-5" />, bg: 'bg-sky2-500/15', fg: 'text-sky2-400' },
  workshop: { label: 'Workshop', icon: <Wrench className="w-5 h-5" />, bg: 'bg-violet-500/15', fg: 'text-violet-300' },
  research: { label: 'Research', icon: <FlaskConical className="w-5 h-5" />, bg: 'bg-teal-500/15', fg: 'text-teal-300' },
  club: { label: 'Club', icon: <Users className="w-5 h-5" />, bg: 'bg-indigo-500/15', fg: 'text-indigo-300' },
  event: { label: 'Event', icon: <CalendarDays className="w-5 h-5" />, bg: 'bg-fuchsia-500/15', fg: 'text-fuchsia-300' },
};
