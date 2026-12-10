import { Sparkles, X } from 'lucide-react';
import { ThemeMode } from './Header';

interface JudgeBannerProps {
  theme: ThemeMode;
  onDismiss: () => void;
}

export function JudgeBanner({ theme, onDismiss }: JudgeBannerProps) {
  const isLight = theme === 'light';

  return (
    <section
      aria-label="Judge Quick-Guide"
      className={`rounded-xl px-4 py-2.5 mb-3 shadow-sm border ${
        isLight
          ? 'bg-amber-50 border-amber-300 text-slate-800'
          : 'bg-slate-900/90 border-amber-400/30 text-slate-200'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0 text-xs">
          <Sparkles
            className={`h-4 w-4 shrink-0 ${isLight ? 'text-amber-700' : 'text-amber-400'}`}
            aria-hidden="true"
          />
          <p className={`truncate ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            <strong className={`font-bold ${isLight ? 'text-amber-900' : 'text-amber-200'}`}>
              Judge Quick-Guide:
            </strong>{' '}
            Open{' '}
            <strong className={`font-semibold ${isLight ? 'text-amber-950' : 'text-white'}`}>
              Detective Studio
            </strong>
            , click a sample preset, run match, then verify 2/3 clues (
            <em className={`font-semibold ${isLight ? 'text-amber-950' : 'text-amber-100'}`}>
              mountain sunset
            </em>
            ,{' '}
            <em className={`font-semibold ${isLight ? 'text-amber-950' : 'text-amber-100'}`}>
              space shuttle
            </em>
            ,{' '}
            <em className={`font-semibold ${isLight ? 'text-amber-950' : 'text-amber-100'}`}>
              top right
            </em>
            ).
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss Judge Quick-Guide banner"
          className={`p-1 rounded-lg transition-colors shrink-0 ${
            isLight
              ? 'text-amber-900 hover:text-amber-950 hover:bg-amber-100'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
