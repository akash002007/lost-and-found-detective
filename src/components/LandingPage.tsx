import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  MapPin,
  PhoneOff,
  Radar,
  ShieldAlert,
  ShieldCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import { SEED_FOUND_ITEMS } from '../data/seedData';
import { PublicItemDTO } from '../schemas/itemSchemas';
import { ThemeMode } from './Header';

interface LandingPageProps {
  theme: ThemeMode;
  openVaultCount: number;
  recentFoundItems: PublicItemDTO[];
  onStartLost: () => void;
  onStartFound: () => void;
  onLaunchDemo: () => void;
  onInspectVault: () => void;
}

const SAFE_ZONE_TABS = [
  {
    id: 'gate',
    name: 'Main Security Gate',
    lat: 37.4302,
    lng: -122.1681,
    hours: 'Open 24/7 · Staffed Dispatch Desk',
    badge: 'North Perimeter',
  },
  {
    id: 'library',
    name: 'Central Library Desk',
    lat: 37.4275,
    lng: -122.1697,
    hours: 'Open 24/7 · Ground Floor Security',
    badge: 'Central Campus',
  },
  {
    id: 'student-center',
    name: 'Campus Student Center',
    lat: 37.4241,
    lng: -122.1705,
    hours: 'Daily 7:00 AM – 11:00 PM · Info Booth',
    badge: 'South Quad',
  },
];

const TICKER_ITEMS = [
  'RECOVERED · Navy Smartphone @ Central Library Desk (PIN #482910)',
  'REDACTED · Brown Leather Wallet @ Campus Student Center (PII Blur Active)',
  'VERIFIED · 65W USB-C Charger @ Engineering Hall 204 (3/3 Clues Matched)',
  'SAFE-ZONE · Keys + Oakwood RFID Fob @ Main Security Gate',
];

export function LandingPage({
  theme,
  openVaultCount,
  recentFoundItems,
  onStartLost,
  onStartFound,
  onLaunchDemo,
  onInspectVault,
}: LandingPageProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [sliderPct, setSliderPct] = useState(25);
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);

  const heroSample = SEED_FOUND_ITEMS[0];
  const activeZone = SAFE_ZONE_TABS[activeZoneIdx] ?? SAFE_ZONE_TABS[0];
  const isMostlyUnlocked = sliderPct >= 50;

  const metrics = [
    { label: 'Active Vault Items', value: `${openVaultCount} Active Vault Items` },
    { label: 'PII Protection', value: '100% PII Auto-Redacted' },
    { label: 'Geo-Fence Radius', value: '3.0 km Geo-Trajectory Fence' },
    { label: 'Privacy Guarantee', value: 'Zero Contact Leaks' },
  ];

  return (
    <div className="space-y-12">
      {/* 1. Full-Width Hero Section with Interactive Before/After Slider */}
      <section
        aria-labelledby="landing-hero-heading"
        className="relative overflow-hidden rounded-3xl bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 p-6 sm:p-10 shadow-2xl shadow-black/40"
      >
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" aria-hidden="true" />
              Autonomous AI Recovery &amp; Zero-Leak Blind Vault
            </span>

            <h2
              id="landing-hero-heading"
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
            >
              Lost Something on Campus? Let the{' '}
              <span className={theme === 'light' ? 'text-amber-600' : 'text-amber-400'}>
                AI Detective Verify &amp; Recover It.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Multimodal Canvas color matching and hidden-clue ownership interrogation reunite lost
              items safely—even if you lost your phone and don&rsquo;t have a photo.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartLost}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-all hover:-translate-y-0.5 shadow-lg shadow-amber-500/20"
              >
                I Lost Something
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onStartFound}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-slate-100 border border-slate-700 font-semibold text-sm transition-all hover:-translate-y-0.5"
              >
                I Found Something
              </button>
              <button
                type="button"
                onClick={onLaunchDemo}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/40 font-semibold text-sm transition-all hover:-translate-y-0.5"
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                Launch 15-Second Demo
              </button>
            </div>
          </div>

          {/* Right-Side Interactive Before / After Blind Vault Comparison Slider */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-slate-950/90 border border-white/10 border-t-white/15 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  {isMostlyUnlocked ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  )}
                  {isMostlyUnlocked ? 'Verified Owner View' : 'Public Redacted View'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSliderPct(0)}
                    className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors ${
                      !isMostlyUnlocked
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <EyeOff className="h-3 w-3 inline mr-1" aria-hidden="true" />
                    Blurred
                  </button>
                  <button
                    type="button"
                    onClick={() => setSliderPct(100)}
                    className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors ${
                      isMostlyUnlocked
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Eye className="h-3 w-3 inline mr-1" aria-hidden="true" />
                    Unlocked
                  </button>
                </div>
              </div>

              <div className="relative h-44 w-full rounded-xl overflow-hidden border border-white/10 bg-slate-900 select-none">
                {heroSample.blurredImageUrl && (
                  <img
                    src={heroSample.blurredImageUrl}
                    alt="Public redacted smartphone preview with PII blurred"
                    className="absolute inset-0 w-full h-full object-contain p-3 blur-sm"
                  />
                )}
                {heroSample.imageUrl && (
                  <div
                    className="absolute inset-0 overflow-hidden bg-slate-900"
                    style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
                  >
                    <img
                      src={heroSample.imageUrl}
                      alt="Verified owner smartphone preview unlocked after 3-question quiz"
                      className="w-full h-full object-contain p-3"
                    />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.95)]"
                  style={{ left: `${sliderPct}%` }}
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/85 text-[10px] font-mono text-emerald-300 border border-white/10">
                  PIN: 482910
                </span>
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-slate-950/85 text-[10px] font-mono text-amber-300 border border-white/10">
                  PII Blur
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <label htmlFor="hero-vault-slider" className="font-medium">
                    Drag Before / After Blind Vault Split
                  </label>
                  <span className="font-mono text-amber-300">{sliderPct}%</span>
                </div>
                <input
                  id="hero-vault-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPct}
                  onChange={(e) => setSliderPct(Number(e.target.value))}
                  aria-label="Compare Public Redacted View and Verified Owner View"
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Recent-Recovery Ticker Strip */}
        <div
          aria-label="Live Campus Recovery Ticker"
          className="mt-8 pt-4 border-t border-white/10 overflow-hidden"
        >
          <div className="flex items-center gap-6 whitespace-nowrap animate-ticker text-xs font-mono text-slate-300">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((entry, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                {entry}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Live Platform Metrics Strip */}
      <section aria-label="Platform Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 px-4 py-3.5 text-center transition-all hover:-translate-y-0.5"
          >
            <p className="text-sm font-bold text-white">{metric.value}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{metric.label}</p>
          </div>
        ))}
      </section>

      {/* 3. Asymmetric 4-Card Bento Grid for "How It Works" */}
      <section id="how-it-works" aria-labelledby="how-it-works-heading" className="space-y-5 scroll-mt-24">
        <div className="space-y-1">
          <h2 id="how-it-works-heading" className="text-2xl font-bold text-white">
            How It Works
          </h2>
          <p className="text-sm text-slate-400">
            Four coordinated forensic defenses from intake to Safe-Zone handoff.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Wide Card 1: Spatio-Temporal Trajectory Radar */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.35 }}
            className="md:col-span-7 bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 hover:border-amber-400/40 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6 transition-all hover:-translate-y-0.5"
          >
            <div className="w-36 h-36 shrink-0">
              <svg viewBox="0 0 160 160" className="w-full h-full" aria-hidden="true">
                <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(148,163,184,0.2)" />
                <circle cx="80" cy="80" r="42" fill="none" stroke="rgba(245,158,11,0.25)" strokeDasharray="3 3" />
                <g className="animate-radar-spin" style={{ transformOrigin: '80px 80px' }}>
                  <path d="M80 80 L80 12 A68 68 0 0 1 140 46 Z" fill="rgba(245,158,11,0.16)" />
                  <line x1="80" y1="80" x2="80" y2="12" stroke="#fbbf24" strokeWidth="1.5" />
                </g>
                <circle cx="52" cy="48" r="4" fill="#38bdf8" className="motion-safe:animate-pulse" />
                <circle cx="114" cy="64" r="4" fill="#34d399" className="motion-safe:animate-pulse" />
                <circle cx="88" cy="118" r="4" fill="#fbbf24" className="motion-safe:animate-pulse" />
              </svg>
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-300">
                <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                STAGE 01 · SPATIO-TEMPORAL RADAR
              </span>
              <h3 className="text-base font-bold text-white">Spatio-Temporal Trajectory Radar</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Filters candidates within a 3.0 km Haversine perimeter and eliminates time-travel
                paradoxes before running 4-factor visual &amp; semantic scoring.
              </p>
            </div>
          </motion.article>

          {/* Card 2: Lost My Phone No-Photo Proxy Mode */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : 0.06 }}
            className="md:col-span-5 bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 hover:border-sky-400/40 rounded-2xl p-6 space-y-3 transition-all hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 rounded-xl bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400">
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-mono text-sky-300">PROXY MODE</span>
            </div>
            <h3 className="text-base font-bold text-white">&ldquo;Lost My Phone&rdquo; No-Photo Proxy</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Report from a friend&rsquo;s laptop using text or voice dictation with buddy email routing—zero photo upload required.
            </p>
            <div className="rounded-lg bg-slate-950/90 border border-white/10 px-3 py-2 text-[11px] font-mono text-sky-300">
              Buddy Route: friend-laptop@campus.edu
            </div>
          </motion.article>

          {/* Card 3: Anti-Scam 3-Strike Interrogation Lock */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : 0.12 }}
            className="md:col-span-5 bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 hover:border-rose-400/40 rounded-2xl p-6 space-y-3 transition-all hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 rounded-xl bg-rose-500/10 border border-rose-400/30 flex items-center justify-center text-rose-400">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-mono text-rose-300">3-STRIKE GUARD</span>
            </div>
            <h3 className="text-base font-bold text-white">Anti-Scam 3-Strike Interrogation Lock</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Claimants must pass &ge;2/3 hidden-clue questions. Brute-force guessing locks the vault after 3 failed attempts.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">Try 1/3</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">Try 2/3</span>
              <span className="px-2 py-0.5 rounded bg-rose-600/30 text-rose-200 border border-rose-400/40 font-bold">LOCKED</span>
            </div>
          </motion.article>

          {/* Wide Card 4: Google Maps Safe-Zone Handoff */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : 0.18 }}
            className="md:col-span-7 bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 hover:border-emerald-400/40 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-5 transition-all hover:-translate-y-0.5"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-300">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                STAGE 04 · SAFE-ZONE HANDOFF
              </span>
              <h3 className="text-base font-bold text-white">Google Maps Safe-Zone Handoff</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Verified owners receive a cryptographic 6-digit PIN and live Google Maps directions to a staffed campus security desk.
              </p>
            </div>
            <div className="shrink-0 rounded-xl bg-slate-950/90 border border-emerald-500/30 px-4 py-3 text-center space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Recovery PIN</p>
              <p className="text-xl font-mono font-bold text-amber-400 tracking-widest">482910</p>
              <p className="text-[10px] text-emerald-300 flex items-center justify-center gap-1">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                Staffed Desk
              </p>
            </div>
          </motion.article>
        </div>
      </section>

      {/* 4. Interactive Campus Safe-Zone Selector */}
      <section
        aria-labelledby="safezone-selector-heading"
        className="bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 rounded-3xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="safezone-selector-heading" className="text-xl font-bold text-white flex items-center gap-2">
              <MapPin className="h-5 w-5 text-sky-400" aria-hidden="true" />
              Interactive Campus Safe-Zone Selector
            </h2>
            <p className="text-xs text-slate-400">
              Switch between staffed campus pickup desks to inspect hours, coordinates, and live Google Maps directions.
            </p>
          </div>
          <div role="tablist" aria-label="Campus Safe-Zone Desks" className="flex flex-wrap gap-2">
            {SAFE_ZONE_TABS.map((zone, idx) => (
              <button
                key={zone.id}
                type="button"
                role="tab"
                aria-selected={activeZoneIdx === idx}
                onClick={() => setActiveZoneIdx(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  activeZoneIdx === idx
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-950/80 text-slate-300 hover:bg-slate-800 border border-white/10'
                }`}
              >
                {zone.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 space-y-3 rounded-2xl bg-slate-950/85 border border-white/10 p-5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] font-semibold text-sky-300">
              {activeZone.badge}
            </span>
            <h3 className="text-base font-bold text-white">{activeZone.name}</h3>
            <p className="text-xs text-slate-300 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              {activeZone.hours}
            </p>
            <p className="text-xs font-mono text-slate-400">
              GPS: {activeZone.lat.toFixed(4)}, {activeZone.lng.toFixed(4)}
            </p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${activeZone.lat},${activeZone.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
            >
              Get Google Maps Directions
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="lg:col-span-8">
            <iframe
              title={`Google Map for ${activeZone.name}`}
              src={`https://www.google.com/maps?q=${activeZone.lat},${activeZone.lng}&output=embed`}
              className="w-full h-64 rounded-2xl border border-white/10 bg-slate-950"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 5. Traditional Boards vs. Lost & Found Detective Comparison */}
      <section aria-labelledby="comparison-heading" className="space-y-4">
        <h2 id="comparison-heading" className="text-2xl font-bold text-white">
          Why It&rsquo;s Different
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <article className="bg-slate-900/75 border border-rose-500/25 border-t-rose-400/30 rounded-2xl p-6 space-y-3 transition-all hover:-translate-y-0.5">
            <h3 className="text-base font-bold text-rose-300 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              Traditional WhatsApp / Noticeboard Posts
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                Exposes personal phone numbers, student IDs, and lockscreens publicly.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                Lets scammers inspect photos and guess item details to fake ownership.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                Leaves owners stranded if they lost their phone and have no camera.
              </li>
            </ul>
          </article>

          <article className="bg-slate-900/85 backdrop-blur-md border border-emerald-500/30 border-t-emerald-400/40 rounded-2xl p-6 space-y-3 transition-all hover:-translate-y-0.5">
            <h3 className="text-base font-bold text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              Blind Vault + Proxy Phone Mode
            </h3>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                Auto-blurs photos in Canvas and strips hidden clues via <code className="text-amber-300">toPublicItemDTO()</code>.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                Blocks scammers with 3-question interrogation and a 3-attempt anti-brute-force lock.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                Supports No-Photo &ldquo;Lost My Phone&rdquo; Proxy Mode with friend email routing + Safe-Zone PIN.
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* 6. Live Recently Found Preview Strip */}
      <section aria-labelledby="recent-found-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="recent-found-heading" className="text-2xl font-bold text-white">
              Recently Found in the Blind Vault
            </h2>
            <p className="text-xs text-slate-400">
              Live pre-seeded campus items protected by Canvas PII redaction.
            </p>
          </div>
          <button
            type="button"
            onClick={onInspectVault}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            Inspect in Vault &rarr;
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {recentFoundItems.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="bg-slate-900/85 backdrop-blur-md border border-white/10 border-t-white/15 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 hover:border-amber-400/40"
            >
              <div className="flex items-start gap-3">
                <div className="relative h-16 w-16 shrink-0 rounded-xl overflow-hidden border border-white/10 bg-slate-950">
                  {item.blurredImageUrl && (
                    <img
                      src={item.blurredImageUrl}
                      alt={`Blurred privacy thumbnail for ${item.title}`}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate">{item.title}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-sky-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.coordinates.label ?? 'Campus'}</span>
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{item.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onInspectVault}
                className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-amber-300 transition-colors"
              >
                Inspect in Vault &rarr;
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
