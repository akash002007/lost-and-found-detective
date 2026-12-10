import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  EyeOff,
  KeyRound,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  XCircle,
} from 'lucide-react';
import { SEED_FOUND_ITEMS } from '../data/seedData';
import { mapRgbToColorName } from '../engine/imageAnalyzer';
import { isTimelinePlausible, MAX_DISTANCE_KM } from '../engine/matchingEngine';
import { generateVerificationQuiz, toPublicItemDTO } from '../engine/verificationAgent';

interface HowItWorksPageProps {
  onLaunchStudio: () => void;
}

type StageId = 'canvas' | 'geotime' | 'sanitizer' | 'quiz';

/** Formats JSON while keeping short primitive arrays on a single line. */
function formatCompactJson(value: unknown): string {
  const raw = JSON.stringify(value, null, 2);
  return raw.replace(/\[\s*\n\s*([^\[\]\{\}]+?)\s*\n\s*\]/g, (_match, inner: string) => {
    const singleLine = inner.replace(/\s*\n\s*/g, ' ');
    return `[${singleLine}]`;
  });
}

function VisualStageCard({
  stageId,
  sampleFound,
  sanitizedDto,
  generatedQuiz,
}: {
  stageId: StageId;
  sampleFound: (typeof SEED_FOUND_ITEMS)[number];
  sanitizedDto: ReturnType<typeof toPublicItemDTO>;
  generatedQuiz: ReturnType<typeof generateVerificationQuiz>;
}) {
  if (stageId === 'canvas') {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-950/90 border border-white/10 p-4 space-y-3">
          <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
            What the Finder Uploads
          </p>
          <div className="flex items-center gap-4">
            {sampleFound.imageUrl && (
              <img
                src={sampleFound.imageUrl}
                alt="Unblurred photo uploaded by finder"
                className="h-20 w-20 rounded-xl object-cover border border-white/10 bg-slate-900"
              />
            )}
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-white">Photo of Navy Phone</p>
              <p className="text-slate-400">Visible lockscreen, case sticker, and colors</p>
              <div className="flex gap-1.5">
                {['navy', 'blue', 'black'].map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-[10px] text-slate-300 capitalize">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/90 border border-emerald-500/30 p-4 space-y-3">
          <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
            What the Public Sees
          </p>
          <div className="flex items-center gap-4">
            {sampleFound.blurredImageUrl && (
              <img
                src={sampleFound.blurredImageUrl}
                alt="Blurred privacy thumbnail shown publicly"
                className="h-20 w-20 rounded-xl object-cover border border-white/10 bg-slate-900 blur-sm"
              />
            )}
            <div className="space-y-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                Sensitive details auto-hidden
              </span>
              <p className="text-slate-300">
                Resized to 256×256 on Canvas; lockscreen &amp; ID details blurred before listing.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stageId === 'geotime') {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-950/90 border border-white/10 p-4 space-y-3">
          <p className="text-xs font-bold text-sky-300 uppercase tracking-wider">
            Lost Report vs. Found Item
          </p>
          <div className="space-y-2 text-xs">
            <div className="rounded-lg bg-slate-900 border border-white/10 p-3 flex items-center justify-between">
              <span className="font-semibold text-white">Central Library</span>
              <span className="font-mono text-amber-300">Lost 2:00 PM</span>
            </div>
            <div className="rounded-lg bg-slate-900 border border-white/10 p-3 flex items-center justify-between">
              <span className="font-semibold text-white">Cafeteria</span>
              <span className="font-mono text-sky-300">Found 3:15 PM</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/90 border border-emerald-500/30 p-4 space-y-3">
          <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
            Forensic Checks Passed
          </p>
          <ul className="space-y-2 text-xs text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              0.4 km apart (within 3 km)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              Valid timeline (found after loss)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              94% Visual &amp; Text Match
            </li>
          </ul>
        </div>
      </div>
    );
  }

  if (stageId === 'sanitizer') {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-950/90 border border-white/10 p-4 space-y-2.5">
          <p className="text-xs font-bold text-sky-300 uppercase tracking-wider">
            Public Listing
          </p>
          <p className="text-sm font-bold text-white">{sanitizedDto.title}</p>
          <p className="text-xs text-slate-300">
            Navy Smartphone · General description only. Secret attributes are completely absent from
            the public feed.
          </p>
        </div>

        <div className="rounded-xl bg-slate-950/90 border border-amber-400/30 p-4 space-y-2.5">
          <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
            Locked Secret Clues
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-slate-200">
              <Lock className="h-3 w-3 text-amber-400" aria-hidden="true" />
              Wallpaper design
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-slate-200">
              <Lock className="h-3 w-3 text-amber-400" aria-hidden="true" />
              Back-case sticker
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-slate-200">
              <Lock className="h-3 w-3 text-amber-400" aria-hidden="true" />
              Screen protector chip
            </span>
          </div>
          <p className="text-[11px] text-amber-200/90">
            Never sent to browser until verified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="rounded-xl bg-slate-950/90 border border-white/10 p-4 space-y-2.5">
        <p className="text-xs font-bold text-sky-300 uppercase tracking-wider">
          3 Quick Ownership Questions
        </p>
        <ol className="space-y-1.5 text-xs text-slate-200 list-decimal list-inside">
          {generatedQuiz.map((q) => (
            <li key={q.id}>{q.prompt}</li>
          ))}
        </ol>
      </div>

      <div className="rounded-xl bg-slate-950/90 border border-emerald-500/30 p-4 space-y-2.5">
        <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
          Verified Handoff Pass
        </p>
        <div className="space-y-1.5 text-xs">
          <p className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            2/3 Passed
          </p>
          <p className="text-base font-mono font-bold text-amber-400">
            6-Digit Recovery PIN: 482-910
          </p>
          <p className="text-slate-300 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            Safe Meetup: Main Security Gate
          </p>
        </div>
      </div>
    </div>
  );
}

export function HowItWorksPage({ onLaunchStudio }: HowItWorksPageProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeStage, setActiveStage] = useState<StageId>('canvas');
  const [showRawJson, setShowRawJson] = useState(false);
  const [copiedSide, setCopiedSide] = useState<'raw' | 'sanitized' | null>(null);
  const [distanceKm, setDistanceKm] = useState(1.2);
  const [relativeHours, setRelativeHours] = useState(1.5);

  const sampleFound = SEED_FOUND_ITEMS[0];
  const sanitizedDto = useMemo(() => toPublicItemDTO(sampleFound), [sampleFound]);
  const generatedQuiz = useMemo(() => generateVerificationQuiz(sampleFound), [sampleFound]);

  const now = 1_700_000_000_000;
  const timePlausible = isTimelinePlausible(now, now + relativeHours * 3600 * 1000);
  const distancePlausible = distanceKm <= MAX_DISTANCE_KM;
  const trajectoryPlausible = timePlausible && distancePlausible;

  let verdictText = 'PLAUSIBLE TRAJECTORY';
  if (!timePlausible) {
    verdictText = 'REJECTED: TIME-TRAVEL PARADOX';
  } else if (!distancePlausible) {
    verdictText = 'REJECTED: EXCEEDS 3KM FENCE';
  }

  const stages: Array<{
    id: StageId;
    num: string;
    title: string;
    icon: typeof EyeOff;
    rawLabel: string;
    sanitizedLabel: string;
    rawJson: string;
    sanitizedJson: string;
  }> = [
    {
      id: 'canvas',
      num: '01',
      title: 'Privacy Auto-Blur',
      icon: EyeOff,
      rawLabel: 'Raw Upload (Browser File)',
      sanitizedLabel: 'Canvas 256×256 Output',
      rawJson: formatCompactJson({
        fileName: 'phone_lockscreen.jpg',
        mimeType: 'image/jpeg',
        samplePixelRGB: [24, 48, 105],
        containsPII: true,
      }),
      sanitizedJson: formatCompactJson({
        resizedDimensions: '256x256',
        extractedColorName: mapRgbToColorName(24, 48, 105),
        blurredPreviewUrl: 'data:image/jpeg;base64,...(blur:14px)',
        piiRedacted: true,
      }),
    },
    {
      id: 'geotime',
      num: '02',
      title: 'Smart Location & Time Filter',
      icon: Compass,
      rawLabel: 'Raw Candidate Pair',
      sanitizedLabel: 'Stage-1 Filter Output',
      rawJson: formatCompactJson({
        lostCoords: { lat: 37.4271, lng: -122.1701 },
        foundCoords: sampleFound.coordinates,
        maxFenceKm: MAX_DISTANCE_KM,
        timelineGraceMs: 3600000,
      }),
      sanitizedJson: formatCompactJson({
        distanceKm: 0.4,
        within3kmFence: true,
        timelinePlausible: true,
        stage1Passed: true,
      }),
    },
    {
      id: 'sanitizer',
      num: '03',
      title: 'Blind Vault Protection',
      icon: Lock,
      rawLabel: 'Raw StoredItem (Server/Vault)',
      sanitizedLabel: 'toPublicItemDTO() Client Output',
      rawJson: formatCompactJson({
        id: sampleFound.id,
        title: sampleFound.title,
        imageUrl: 'data:image/svg+xml...(UNBLURRED)',
        hiddenVaultClues: sampleFound.hiddenVaultClues,
      }),
      sanitizedJson: formatCompactJson({
        id: sanitizedDto.id,
        title: sanitizedDto.title,
        blurredImageUrl: 'data:image/svg+xml...(BLURRED)',
        hiddenVaultClues: undefined,
        expectedAnswersStripped: true,
      }),
    },
    {
      id: 'quiz',
      num: '04',
      title: 'Ownership Quiz & Safe Pickup',
      icon: KeyRound,
      rawLabel: 'generateVerificationQuiz() Prompts',
      sanitizedLabel: 'Verified Recovery Output',
      rawJson: formatCompactJson(generatedQuiz),
      sanitizedJson: formatCompactJson({
        requiredScore: '2 / 3',
        maxAttemptsBeforeLock: 3,
        pinGenerator: 'crypto.getRandomValues(Uint32Array)',
        issuedRecoveryPin: '482910',
      }),
    },
  ];

  const selectedStage = stages.find((s) => s.id === activeStage) ?? stages[0];

  async function handleCopy(side: 'raw' | 'sanitized', text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSide(side);
      window.setTimeout(() => setCopiedSide(null), 1500);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-10">
      <section aria-labelledby="how-page-heading" className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-xs font-semibold text-amber-300">
          Interactive Recovery Walkthrough
        </span>
        <h2 id="how-page-heading" className="text-3xl font-extrabold text-white">
          How The Lost &amp; Found Detective Works
        </h2>
        <p className="text-sm text-slate-300 max-w-2xl">
          Click through each stage to see how we protect privacy, verify ownership, and coordinate
          safe campus handoffs.
        </p>
      </section>

      {/* 1. Interactive 4-Stage Pipeline Inspector */}
      <section aria-labelledby="inspector-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="inspector-heading" className="text-lg font-bold text-white">
            1. 4-Stage Recovery Pipeline
          </h3>
          <button
            type="button"
            onClick={() => setShowRawJson((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-300 transition-colors"
          >
            <Code2 className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            {showRawJson ? 'Show Visual Story' : 'View Raw JSON'}
          </button>
        </div>

        <div role="tablist" aria-label="Forensic Pipeline Stages" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stages.map((stage) => {
            const Icon = stage.icon;
            const isSelected = stage.id === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveStage(stage.id)}
                className={`relative overflow-hidden text-left rounded-2xl p-4 border transition-all ${
                  isSelected
                    ? 'bg-amber-400/15 border-amber-400 text-white shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/85 border-white/10 text-slate-300 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon
                    className={`h-5 w-5 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-slate-400">{stage.num}</span>
                </div>
                <p className="text-sm font-bold">{stage.title}</p>
                {isSelected && (
                  <motion.div
                    layoutId={reducedMotion ? undefined : 'stage-active-bar'}
                    className="absolute inset-x-0 bottom-0 h-1 bg-amber-400"
                  />
                )}
              </button>
            );
          })}
        </div>

        <motion.div
          key={`${selectedStage.id}-${showRawJson ? 'json' : 'visual'}`}
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22 }}
          className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 p-5"
        >
          {!showRawJson ? (
            <VisualStageCard
              stageId={selectedStage.id}
              sampleFound={sampleFound}
              sanitizedDto={sanitizedDto}
              generatedQuiz={generatedQuiz}
            />
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-rose-300 font-mono">
                    {selectedStage.rawLabel}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[10px] font-mono text-rose-300">
                      INPUT PAYLOAD
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('raw', selectedStage.rawJson)}
                      aria-label="Copy raw input JSON payload"
                      className="p-1 rounded bg-slate-950 border border-white/10 text-slate-400 hover:text-white"
                    >
                      {copiedSide === 'raw' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
                <pre className="flex-1 rounded-xl bg-slate-950 border border-white/10 p-4 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-64">
                  {selectedStage.rawJson}
                </pre>
              </div>

              <div className="space-y-2 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-emerald-300 font-mono">
                    {selectedStage.sanitizedLabel}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
                      SANITIZED OUTPUT
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('sanitized', selectedStage.sanitizedJson)}
                      aria-label="Copy sanitized output JSON payload"
                      className="p-1 rounded bg-slate-950 border border-white/10 text-slate-400 hover:text-white"
                    >
                      {copiedSide === 'sanitized' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
                <pre className="flex-1 rounded-xl bg-slate-950 border border-emerald-500/30 p-4 text-[11px] font-mono text-emerald-200 overflow-x-auto max-h-64">
                  {selectedStage.sanitizedJson}
                </pre>
              </div>
            </div>
          )}
        </motion.div>
      </section>

      {/* 2. Live Trajectory & Time-Travel Paradox Mini-Sandbox */}
      <section
        aria-labelledby="sandbox-heading"
        className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="sandbox-heading" className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="h-5 w-5 text-sky-400" aria-hidden="true" />
              2. Live Trajectory &amp; Time-Travel Paradox Sandbox
            </h3>
            <p className="text-xs text-slate-400">
              Test how the geo-time filter rejects impossible distances or items found before they were lost.
            </p>
          </div>
          <div
            aria-live="polite"
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border ${
              trajectoryPlausible
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
            }`}
          >
            {verdictText}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sandbox-distance" className="font-semibold text-slate-200">
                Distance Apart (0.1 km – 5.0 km)
              </label>
              <span className="font-mono text-amber-300">{distanceKm.toFixed(1)} km</span>
            </div>
            <input
              id="sandbox-distance"
              type="range"
              min={0.1}
              max={5.0}
              step={0.1}
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              aria-label="Distance apart in kilometers"
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sandbox-time" className="font-semibold text-slate-200">
                Found Time Relative to Loss (-2h to +6h)
              </label>
              <span className="font-mono text-sky-300">
                {relativeHours >= 0 ? `+${relativeHours.toFixed(1)}h` : `${relativeHours.toFixed(1)}h`}
              </span>
            </div>
            <input
              id="sandbox-time"
              type="range"
              min={-2.0}
              max={6.0}
              step={0.5}
              value={relativeHours}
              onChange={(e) => setRelativeHours(Number(e.target.value))}
              aria-label="Found time relative to loss in hours"
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 3. Side-by-Side Comparison */}
      <section aria-labelledby="compare-heading" className="space-y-4">
        <h3 id="compare-heading" className="text-lg font-bold text-white">
          3. Campus WhatsApp Groups vs. The Lost &amp; Found Detective
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <article className="bg-slate-900/75 border border-rose-500/25 rounded-2xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-rose-300 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Campus WhatsApp Groups
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                Exposes personal phone numbers to hundreds of strangers.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                Unredacted photos allow scammers to fake ownership claims.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                Impossible to report a lost phone without access to a camera.
              </li>
            </ul>
          </article>

          <article className="bg-slate-900/85 border border-emerald-500/30 rounded-2xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              The Lost &amp; Found Detective
            </h4>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                Blind Vault blurs PII and strips secret clues before public display.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                No-Photo Proxy Mode lets you report from a friend&rsquo;s laptop.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                Safe-Zone handoff routes verified owners to staffed campus desks via Google Maps.
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* 4. Bottom CTA & Engineering Trust Strip */}
      <section
        aria-label="Engineering Guarantees"
        className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 p-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap gap-2">
          {[
            'Zod Input Validation',
            '3-Attempt Anti-Scam Lock',
            'Google Maps Safe-Zones',
            'WCAG AA Accessible',
          ].map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-xs font-medium text-slate-200"
            >
              <MapPin className="h-3 w-3 text-amber-400" aria-hidden="true" />
              {badge}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={onLaunchStudio}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors"
        >
          Try It Live in Detective Studio
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
