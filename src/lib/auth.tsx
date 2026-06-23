import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Profile } from '../types';

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  addXp: (delta: number) => Promise<void>;
}

const Ctx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (uid: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', uid)
      .maybeSingle();
    if (error) {
      console.error('profile load error', error);
      return;
    }
    if (!data) {
      // create on first sign-in
      const { data: created, error: cerr } = await supabase
        .from('profiles')
        .insert({ user_id: uid })
        .select()
        .maybeSingle();
      if (cerr) console.error('profile create error', cerr);
      setProfile(created as Profile | null);
      return;
    }
    setProfile(data as Profile);
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      const uid = data.session?.user?.id;
      if (uid) {
        loadProfile(uid).finally(() => mounted && setLoading(false));
      } else {
        setLoading(false);
      }
    });

    // onAuthStateChange: avoid awaiting inside the callback (deadlock guard).
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      const uid = sess?.user?.id;
      if (uid) {
        (async () => {
          await loadProfile(uid);
        })();
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = async () => {
    const uid = session?.user?.id;
    if (uid) await loadProfile(uid);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
  };

  const addXp = async (delta: number) => {
    if (!profile) return;
    const newXp = Math.max(0, profile.xp + delta);
    const { error } = await supabase
      .from('profiles')
      .update({ xp: newXp })
      .eq('user_id', profile.user_id);
    if (!error) {
      setProfile({ ...profile, xp: newXp });
    }
  };

  const value = useMemo<AuthState>(
    () => ({ session, user: session?.user ?? null, profile, loading, refreshProfile, signOut, addXp }),
    [session, profile, loading],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used within AuthProvider');
  return v;
}
