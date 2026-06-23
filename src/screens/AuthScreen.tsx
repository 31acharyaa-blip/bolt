import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { GraduationCap, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

export function AuthScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-5">
      {/* animated background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="bg-dots absolute inset-0 opacity-60" />
        <div className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-brand-500/20 blur-3xl" style={{ animation: 'orb-drift-a 14s ease-in-out infinite' }} />
        <div className="absolute top-1/3 right-0 w-72 h-72 rounded-full bg-sky2-500/15 blur-3xl" style={{ animation: 'orb-drift-b 18s ease-in-out infinite' }} />
        <div className="absolute -bottom-16 left-1/3 w-56 h-56 rounded-full bg-accent-500/10 blur-3xl" style={{ animation: 'orb-drift-c 20s ease-in-out infinite' }} />
      </div>

      <div className="relative w-full max-w-sm" style={{ animation: 'risefade 0.4s ease-out both' }}>
        {/* logo */}
        <div className="text-center mb-7">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
            style={{
              background: 'linear-gradient(135deg, #15b06a, #0ea5e9)',
              boxShadow: '0 0 32px rgba(21,176,106,0.45)',
              animation: 'pop 0.5s ease-out 0.1s both',
            }}
          >
            <GraduationCap className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-black tracking-tight" style={{ animation: 'risefade 0.35s ease-out 0.15s both' }}>
            Saarthi
          </h1>
          <p className="text-white/40 text-sm mt-1" style={{ animation: 'risefade 0.35s ease-out 0.2s both' }}>
            Find the ECs that get Nepali students into college.
          </p>
        </div>

        {/* card */}
        <div className="glass rounded-3xl p-5 shadow-card" style={{ animation: 'risefade 0.35s ease-out 0.1s both' }}>
          {/* tab toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.04] mb-5">
            {(['signup', 'signin'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); }}
                className={`py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
                  mode === m
                    ? 'bg-brand-500 text-white shadow-glow'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {m === 'signup' ? 'Create account' : 'Sign in'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-white/45 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com" className="field pl-10 text-sm" autoComplete="email" />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-white/45 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters" className="field pl-10 text-sm"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
              </div>
            </div>

            {error && (
              <div
                className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2"
                style={{ animation: 'pop 0.25s ease-out both' }}
              >
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm font-bold mt-1">
              {loading
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <>{mode === 'signup' ? 'Create my profile' : 'Sign in'} <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-[11px] text-white/30 mt-4">
            Your progress is saved and synced across devices.
          </p>
        </div>
      </div>
    </div>
  );
}
