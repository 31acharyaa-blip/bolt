import { useEffect, useRef } from 'react';
import { useAuth } from '../lib/auth';
import { rankForXp } from '../lib/engine';
import { LayoutDashboard, Compass, Target, User } from 'lucide-react';

export type Tab = 'home' | 'opportunities' | 'goals' | 'profile';

const NAV: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'home',          label: 'Home',     icon: <LayoutDashboard className="w-[18px] h-[18px]" /> },
  { id: 'opportunities', label: 'Discover', icon: <Compass className="w-[18px] h-[18px]" /> },
  { id: 'goals',         label: 'Goals',    icon: <Target className="w-[18px] h-[18px]" /> },
  { id: 'profile',       label: 'Profile',  icon: <User className="w-[18px] h-[18px]" /> },
];

// Interactive canvas: mouse/touch moves the top orb subtly
function AmbientBackground() {
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;

    const onMove = (e: MouseEvent | TouchEvent) => {
      const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const y = 'touches' in e ? e.touches[0].clientY : e.clientY;
      tx = (x / window.innerWidth  - 0.5) * 80;
      ty = (y / window.innerHeight - 0.5) * 60;
    };

    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (orbRef.current) {
        orbRef.current.style.transform = `translate(${cx}px, ${cy}px)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="bg-scene">
      <div className="bg-dots" />
      <div ref={orbRef} className="orb orb-a" style={{ transition: 'none' }} />
      <div className="orb orb-b animate-floaty" />
      <div className="orb orb-c" />
    </div>
  );
}

export function AppShell({
  tab, setTab, children,
}: {
  tab: Tab; setTab: (t: Tab) => void; children: React.ReactNode;
}) {
  const { profile } = useAuth();
  const rank = rankForXp(profile?.xp || 0);

  return (
    <div className="min-h-screen relative">
      <AmbientBackground />

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-5 pb-28 pt-5">
        {/* top bar */}
        <header className="flex items-center justify-between mb-6 animate-risefade">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-sky2-500 grid place-items-center shadow-glow">
              <span className="text-white font-black text-sm leading-none">S</span>
            </div>
            <div>
              <div className="font-extrabold text-sm leading-tight">Saarthi</div>
              <div className="text-[10px] text-white/35 leading-none">{profile?.district || 'Nepal'}</div>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full glass"
            style={{ animation: 'risefade 0.35s ease-out 0.1s both' }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: rank.color }} />
            <span className="text-[11px] font-bold" style={{ color: rank.color }}>{rank.name}</span>
            <span className="text-[10px] text-white/35">· {profile?.xp || 0} XP</span>
          </div>
        </header>

        {children}
      </div>

      {/* bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-40 pb-safe">
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div
            className="glass rounded-2xl flex items-center justify-around py-1.5 px-1 shadow-card"
            style={{ animation: 'risefade 0.4s ease-out 0.15s both' }}
          >
            {NAV.map((n) => {
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className="relative flex flex-col items-center gap-0.5 px-5 py-1.5 rounded-xl transition-all duration-200 active:scale-90"
                >
                  <span
                    className="transition-all duration-200"
                    style={{
                      color: active ? '#38c984' : 'rgba(255,255,255,0.35)',
                      transform: active ? 'scale(1.1)' : 'scale(1)',
                    }}
                  >
                    {n.icon}
                  </span>
                  <span
                    className="text-[9px] font-extrabold tracking-wide transition-all duration-200"
                    style={{ color: active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.3)' }}
                  >
                    {n.label}
                  </span>
                  {active && (
                    <span
                      className="absolute -bottom-0.5 w-3.5 h-0.5 rounded-full bg-brand-400"
                      style={{ animation: 'pop 0.22s ease-out' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
