import { MapPin, RotateCcw, ShieldCheck } from 'lucide-react';
import { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onResetDemo: () => void;
}

const SAFE_ZONE_POINTS = [
  'Main Security Gate (24/7 Staffed)',
  'Central Library Desk (24/7)',
  'Student Union Info Booth',
];

export function Footer({ onNavigate, onResetDemo }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white/90 dark:border-white/10 dark:bg-[#060913]/90 backdrop-blur-md mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid sm:grid-cols-3 gap-6 text-xs">
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-white">The Lost &amp; Found Detective</p>
          <p className="text-slate-400 leading-relaxed">
            Zero-API-key campus recovery platform powered by HTML5 Canvas redaction, Haversine
            geo-fencing, and Blind Vault verification.
          </p>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-medium">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Privacy &amp; Zero-PII-Leak Verified
          </span>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
            Quick Navigation
          </p>
          <ul className="space-y-1.5 text-slate-400">
            <li>
              <button type="button" onClick={() => onNavigate('landing')} className="hover:text-amber-300">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('intake')} className="hover:text-amber-300">
                Detective Studio
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('vault')} className="hover:text-amber-300">
                Public Vault
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('security')} className="hover:text-amber-300">
                Security &amp; Redaction
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
            Campus Safe-Zone Pickup Points
          </p>
          <ul className="space-y-1 text-slate-400">
            {SAFE_ZONE_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-sky-400 shrink-0" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-medium transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            Reset Demo State
          </button>
        </div>
      </div>
    </footer>
  );
}
