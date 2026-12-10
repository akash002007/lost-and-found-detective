import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Eye, EyeOff, MapPin } from 'lucide-react';
import { QuizGradeResult } from '../engine/verificationAgent';
import { StoredItem } from '../schemas/itemSchemas';

interface SafeZoneHandoffProps {
  item: StoredItem;
  grade: QuizGradeResult;
}

export function SafeZoneHandoff({ item, grade }: SafeZoneHandoffProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [showRedacted, setShowRedacted] = useState(false);
  const [dissolved, setDissolved] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setTimeout(() => setDissolved(true), 80);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  const { lat, lng } = item.coordinates;
  const mapEmbedUrl = `https://www.google.com/maps?q=${lat},${lng}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const activeImage = showRedacted ? item.blurredImageUrl : item.imageUrl;
  const isBlurred = showRedacted || !dissolved;

  return (
    <div aria-live="polite" className="space-y-4">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.35 }}
        className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-start gap-3"
      >
        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-emerald-200">
            Ownership Verified ({grade.score}/{grade.total} clues matched)
          </p>
          <p className="text-xs text-emerald-300/90 mt-0.5">
            Present this cryptographic Recovery PIN at the campus Safe-Zone desk.
          </p>
        </div>
      </motion.div>

      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-slate-950/90 border border-slate-800">
        {activeImage && (
          <div className="space-y-1.5 text-center">
            <div className="relative h-28 w-28 rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
              <img
                src={activeImage}
                alt={
                  showRedacted
                    ? `Redacted preview of ${item.title}`
                    : `Unlocked vault evidence for ${item.title}`
                }
                className={`h-full w-full object-cover motion-safe:transition-[filter] motion-safe:duration-700 ${
                  isBlurred ? 'blur-md scale-105' : 'blur-0 scale-100'
                }`}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowRedacted((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-medium text-slate-300"
            >
              {showRedacted ? (
                <>
                  <Eye className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Show Unlocked
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3 text-amber-400" aria-hidden="true" />
                  Compare Redacted
                </>
              )}
            </button>
          </div>
        )}

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="text-center sm:text-left"
        >
          <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
            6-Digit Recovery PIN
          </p>
          <p className="text-3xl font-mono font-bold tracking-widest text-amber-400 mt-1 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/30 inline-block">
            {grade.recoveryPin}
          </p>
          <p className="text-xs text-slate-400 mt-2 flex items-center justify-center sm:justify-start gap-1">
            <MapPin className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            {item.safeZoneName ?? 'Main Security Gate / Helpdesk'}
          </p>
        </motion.div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-200">Google Maps Safe-Zone Handoff</p>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            Turn-by-Turn Directions
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
        <iframe
          title={`Safe-Zone Map for ${item.safeZoneName ?? item.title}`}
          src={mapEmbedUrl}
          className="w-full h-48 rounded-xl border border-slate-700 bg-slate-950"
          loading="lazy"
        />
      </div>
    </div>
  );
}
