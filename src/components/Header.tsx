import { Moon, RotateCcw, Search, Sun } from 'lucide-react';

export type AppView = 'landing' | 'intake' | 'vault' | 'how-it-works' | 'security';
export type ThemeMode = 'light' | 'dark';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  openCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetDemo: () => void;
}

export function Header({
  activeView,
  onNavigate,
  openCount,
  theme,
  onToggleTheme,
  onResetDemo,
}: HeaderProps) {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'landing', label: 'Home' },
    { id: 'intake', label: 'Detective Studio' },
    { id: 'vault', label: `Public Vault (${openCount})` },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'security', label: 'Security' },
  ];

  return (
    <header className="border-b border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#060913]/85 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 min-h-[68px] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          aria-label="Return to The Lost & Found Detective Home"
          className="flex items-center gap-3 text-left group"
        >
          <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:bg-amber-500/25 transition-colors">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1
              className={`text-base sm:text-lg font-bold tracking-tight flex items-center gap-2 ${
                theme === 'light' ? 'text-slate-900' : 'text-white'
              }`}
            >
              The Lost &amp; Found Detective
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" aria-hidden="true" />
                Live Local AI
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">
              Canvas Vision · Haversine Geo-Filter · Blind Vault Quiz
            </p>
          </div>
        </button>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={activeView === item.id ? 'page' : undefined}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeView === item.id
                  ? 'bg-amber-400 text-slate-950 shadow-sm shadow-amber-500/20'
                  : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle light or dark theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:bg-slate-800 border border-white/10 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            aria-label="Reset demo data and quiz attempts"
            title="Reset demo data"
            className="p-2 rounded-xl bg-slate-900/70 text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-white/10 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </header>
  );
}
