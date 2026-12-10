import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { CAMPUS_ZONES } from '../data/seedData';
import { haversineDistanceKm, MatchPipelineResult } from '../engine/matchingEngine';
import { PublicItemDTO } from '../schemas/itemSchemas';

interface MatchCardProps {
  result: MatchPipelineResult | null;
  openVaultItems: PublicItemDTO[];
  selectedZoneIdx: number;
  onSelectZone: (zoneIdx: number) => void;
  onSelectForVerification: (item: PublicItemDTO) => void;
  onInspectVault: () => void;
}

const RADAR_NODES = [
  { label: 'Central Library', zoneIdx: 0, top: '22%', left: '30%' },
  { label: 'Cafeteria', zoneIdx: 1, top: '34%', left: '72%' },
  { label: 'Main Gate', zoneIdx: 3, top: '72%', left: '66%' },
  { label: 'Science Block', zoneIdx: 4, top: '64%', left: '26%' },
];

const PIPELINE_STAGES = [
  '1. PII Blur',
  '2. Geo-Filter',
  '3. Timeline',
  '4. Vault Quiz',
];

function formatHoursAgo(ts: number): string {
  const hrs = Math.max(1, Math.round((Date.now() - ts) / 3600000));
  return `${hrs}h ago`;
}

function ScoreBar({
  label,
  value,
  colorClass,
  reducedMotion,
}: {
  label: string;
  value: number;
  colorClass: string;
  reducedMotion: boolean;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-200">{value}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${colorClass}`}
          initial={reducedMotion ? { width: `${value}%` } : { width: '0%' }}
          animate={{ width: `${value}%` }}
          transition={{ duration: reducedMotion ? 0 : 0.7, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function ForensicPipelineBar({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  return (
    <div
      aria-label="Live 4-Stage Forensic Pipeline"
      className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-200">4-Stage Forensic Pipeline</span>
        <span className={`font-mono text-[11px] ${active ? 'text-emerald-300' : 'text-amber-300'}`}>
          {active ? 'Scan Complete' : 'Armed'}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PIPELINE_STAGES.map((stage, idx) => (
          <motion.div
            key={stage}
            initial={reducedMotion ? false : { opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.25, delay: active && !reducedMotion ? idx * 0.1 : 0 }}
            className={`rounded-xl px-2.5 py-1.5 border text-[11px] font-medium flex items-center gap-1.5 whitespace-nowrap ${
              active
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-slate-950/80 border-white/10 text-slate-300'
            }`}
          >
            <CheckCircle2
              className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-500'}`}
              aria-hidden="true"
            />
            <span>{stage}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function RecentArrivalsMiniFeed({
  items,
  onInspectVault,
}: {
  items: PublicItemDTO[];
  onInspectVault: () => void;
}) {
  return (
    <section
      aria-labelledby="mini-arrivals-heading"
      className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-3"
    >
      <div className="flex items-center justify-between">
        <h3 id="mini-arrivals-heading" className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Recent Blind Vault Arrivals
        </h3>
        <button
          type="button"
          onClick={onInspectVault}
          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200"
        >
          Inspect in Vault
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {items.slice(0, 2).map((item) => (
          <article
            key={item.id}
            className="rounded-xl bg-slate-950/85 border border-white/10 p-3 flex items-center gap-3"
          >
            <div className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden border border-white/10 bg-slate-900">
              {item.blurredImageUrl && (
                <img
                  src={item.blurredImageUrl}
                  alt={`Blurred thumbnail of ${item.title}`}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{item.title}</p>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-white/10 text-amber-300 capitalize">
                  {item.category.replace('_', ' ')}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                  {formatHoursAgo(item.timestamp)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function InteractiveCampusRadar({
  openVaultItems,
  selectedZoneIdx,
  onSelectZone,
}: {
  openVaultItems: PublicItemDTO[];
  selectedZoneIdx: number;
  onSelectZone: (zoneIdx: number) => void;
}) {
  const [hoveredZone, setHoveredZone] = useState<number | null>(null);

  function countNearbyItems(zoneIdx: number): number {
    const zone = CAMPUS_ZONES[zoneIdx];
    if (!zone) return 0;
    return openVaultItems.filter(
      (item) => haversineDistanceKm(zone, item.coordinates) <= 0.8
    ).length;
  }

  const radarStats = [
    { label: 'Geo-Fence', value: '3.0 km Radius', tone: 'text-sky-300' },
    { label: 'Vault Coverage', value: `${openVaultItems.length} Active Nodes`, tone: 'text-amber-300' },
    { label: 'Privacy Guard', value: '0 PII Leaks', tone: 'text-emerald-300' },
  ];

  return (
    <section
      aria-label="Interactive Campus Geo-Radar"
      className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl shadow-black/25"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radar className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white">Interactive Campus Geo-Radar</h2>
        </div>
        <span className="text-[11px] font-mono text-sky-300">
          Click node to sync location
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative h-44 w-44 shrink-0 rounded-full bg-slate-950/70 border border-white/10 overflow-visible">
          <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
            <circle cx="120" cy="120" r="105" fill="none" stroke="rgba(148,163,184,0.16)" />
            <circle cx="120" cy="120" r="70" fill="none" stroke="rgba(148,163,184,0.16)" strokeDasharray="4 4" />
            <circle cx="120" cy="120" r="35" fill="none" stroke="rgba(245,158,11,0.25)" />
            <line x1="15" y1="120" x2="225" y2="120" stroke="rgba(148,163,184,0.12)" />
            <line x1="120" y1="15" x2="120" y2="225" stroke="rgba(148,163,184,0.12)" />
            <g className="animate-radar-spin" style={{ transformOrigin: '120px 120px' }}>
              <path d="M120 120 L120 15 A105 105 0 0 1 210 68 Z" fill="rgba(245,158,11,0.12)" />
              <line x1="120" y1="120" x2="120" y2="15" stroke="rgba(251,191,36,0.65)" strokeWidth="1.5" />
            </g>
          </svg>

          {RADAR_NODES.map((node) => {
            const isSelected = selectedZoneIdx === node.zoneIdx;
            const showTooltip = hoveredZone === node.zoneIdx || isSelected;
            const nearbyCount = countNearbyItems(node.zoneIdx);

            return (
              <div
                key={node.label}
                style={{ top: node.top, left: node.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <button
                  type="button"
                  onClick={() => onSelectZone(node.zoneIdx)}
                  onMouseEnter={() => setHoveredZone(node.zoneIdx)}
                  onMouseLeave={() => setHoveredZone(null)}
                  onFocus={() => setHoveredZone(node.zoneIdx)}
                  onBlur={() => setHoveredZone(null)}
                  aria-label={`Select ${node.label} (${nearbyCount} found items nearby)`}
                  className={`group relative h-5 w-5 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                    isSelected
                      ? 'bg-amber-400/30 ring-2 ring-amber-400'
                      : 'bg-sky-400/25 hover:bg-sky-400/40'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isSelected ? 'bg-amber-400' : 'bg-sky-400'
                    }`}
                  />
                </button>

                {showTooltip && (
                  <div
                    role="status"
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 whitespace-nowrap rounded-lg bg-slate-950/95 border border-white/15 px-2 py-1 text-[10px] text-slate-100 shadow-lg z-10"
                  >
                    <span className="font-semibold">{node.label}</span>
                    <span className="text-amber-300 font-mono ml-1.5">{nearbyCount} nearby</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex-1 w-full grid grid-cols-1 gap-2">
          {radarStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-slate-950/85 border border-white/10 px-3.5 py-2.5 flex items-center justify-between"
            >
              <span className="text-xs text-slate-400">{stat.label}</span>
              <span className={`text-xs font-mono font-bold ${stat.tone}`}>{stat.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MatchCard({
  result,
  openVaultItems,
  selectedZoneIdx,
  onSelectZone,
  onSelectForVerification,
  onInspectVault,
}: MatchCardProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div className="space-y-4">
      <ForensicPipelineBar active={Boolean(result)} reducedMotion={reducedMotion} />

      {!result ? (
        <InteractiveCampusRadar
          openVaultItems={openVaultItems}
          selectedZoneIdx={selectedZoneIdx}
          onSelectZone={onSelectZone}
        />
      ) : (
        <section aria-labelledby="matches-heading" aria-live="polite" className="space-y-4">
          <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 space-y-2.5 shadow-xl shadow-black/25">
            <div className="flex items-center justify-between gap-2">
              <h2 id="matches-heading" className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-amber-400" aria-hidden="true" />
                Detective Telemetry Strip
              </h2>
              <span className="text-[11px] font-mono text-emerald-300">
                {result.telemetry.computationMs} ms
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-slate-950/90 rounded-lg p-2 border border-white/10">
                <p className="text-sm font-mono font-bold text-white">
                  {result.telemetry.totalDatabaseItems}
                </p>
                <p className="text-[10px] text-slate-400">DB Scanned</p>
              </div>
              <div className="bg-slate-950/90 rounded-lg p-2 border border-white/10">
                <p className="text-sm font-mono font-bold text-emerald-300">
                  {result.telemetry.candidatesAfterGeoTimeFilter}
                </p>
                <p className="text-[10px] text-slate-400">Geo-Time Valid</p>
              </div>
              <div className="bg-slate-950/90 rounded-lg p-2 border border-white/10">
                <p className="text-sm font-mono font-bold text-amber-300">
                  {result.telemetry.eliminatedByTimeParadox}
                </p>
                <p className="text-[10px] text-slate-400">Time Paradoxes</p>
              </div>
              <div className="bg-slate-950/90 rounded-lg p-2 border border-white/10">
                <p className="text-sm font-mono font-bold text-sky-300">
                  {result.telemetry.eliminatedByDistance}
                </p>
                <p className="text-[10px] text-slate-400">&gt; 3km Rejected</p>
              </div>
            </div>
          </div>

          {result.matches.length === 0 ? (
            <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-center space-y-2">
              <ShieldAlert className="h-6 w-6 text-amber-400 mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-200">No high-confidence matches yet</p>
              <p className="text-xs text-slate-400">
                Your lost report has been logged. Check the Public Vault tab or adjust your location/time.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {result.matches.map(({ item, confidence, distanceKm, breakdown }, idx) => (
                <motion.article
                  key={item.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : idx * 0.08 }}
                  className="relative overflow-hidden bg-slate-900/80 backdrop-blur-md border border-white/10 hover:border-amber-400/40 rounded-2xl p-4 space-y-3 shadow-xl shadow-black/25 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative h-24 w-24 shrink-0 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                      {item.blurredImageUrl ? (
                        <img
                          src={item.blurredImageUrl}
                          alt={`Blurred preview of ${item.title}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-600 text-xs">
                          No Photo
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_rgba(251,191,36,0.9)] animate-scan-beam"
                      />
                      <span className="absolute bottom-1 right-1 bg-slate-950/85 text-[10px] px-1.5 py-0.5 rounded text-amber-300 flex items-center gap-0.5">
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        Redacted
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3 text-sky-400" aria-hidden="true" />
                            {item.coordinates.label ?? 'Campus Zone'} · {distanceKm} km away
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {confidence}% Match
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{item.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                    <ScoreBar
                      label="Visual Color"
                      value={breakdown.visualColorScore}
                      colorClass="bg-amber-400"
                      reducedMotion={reducedMotion}
                    />
                    <ScoreBar
                      label="Semantic Overlap"
                      value={breakdown.semanticTextScore}
                      colorClass="bg-emerald-400"
                      reducedMotion={reducedMotion}
                    />
                    <ScoreBar
                      label="Geo-Time Plausibility"
                      value={breakdown.spatioTemporalScore}
                      colorClass="bg-sky-400"
                      reducedMotion={reducedMotion}
                    />
                    <ScoreBar
                      label="Category / Brand"
                      value={breakdown.categoryBrandScore}
                      colorClass="bg-purple-400"
                      reducedMotion={reducedMotion}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectForVerification(item)}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition-colors"
                    >
                      Verify Ownership
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      )}

      <RecentArrivalsMiniFeed items={openVaultItems} onInspectVault={onInspectVault} />
    </div>
  );
}
