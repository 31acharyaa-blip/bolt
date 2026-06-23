import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './lib/auth';
import { AuthScreen } from './screens/AuthScreen';
import { Onboarding } from './screens/Onboarding';
import { AppShell, type Tab } from './screens/AppShell';
import { DashboardScreen } from './screens/DashboardScreen';
import { OpportunitiesScreen } from './screens/OpportunitiesScreen';
import { GoalsScreen } from './screens/GoalsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { Loader2 } from 'lucide-react';

function AppInner() {
  const { session, profile, loading } = useAuth();
  const [tab, setTab] = useState<Tab>('home');

  // Fire-and-forget: refresh the opportunities catalog from the auto-gatherer
  // edge function whenever a signed-in user lands in the app. Keeps data fresh.
  useEffect(() => {
    if (!session) return;
    const fnUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/refresh-opportunities`;
    fetch(fnUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
    }).catch(() => { /* non-fatal */ });
  }, [session]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-400" />
      </div>
    );
  }

  if (!session) return <AuthScreen />;
  if (!profile?.onboarded) return <Onboarding />;

  return (
    <AppShell tab={tab} setTab={setTab}>
      {tab === 'home' && <DashboardScreen setTab={setTab} />}
      {tab === 'opportunities' && <OpportunitiesScreen />}
      {tab === 'goals' && <GoalsScreen />}
      {tab === 'profile' && <ProfileScreen setTab={setTab} />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
