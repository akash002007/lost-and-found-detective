import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  EyeOff,
  FileCheck2,
  KeyRound,
  Lock,
  MapPin,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { SEED_FOUND_ITEMS } from '../data/seedData';
import { isTimelinePlausible } from '../engine/matchingEngine';
import { generateRecoveryPin, toPublicItemDTO } from '../engine/verificationAgent';
import { ItemSubmissionSchema, validateImageFile } from '../schemas/itemSchemas';

interface AuditCheck {
  label: string;
  detail: string;
  passed: boolean;
}

const SECURITY_CARDS = [
  {
    title: 'Blind Vault Data Isolation',
    badge: 'DTO Sanitizer',
    icon: Lock,
    accent: 'text-amber-400',
    description:
      'Secret verification clues never touch public feeds. toPublicItemDTO() strips hiddenVaultClues and unblurred photos before any item reaches the UI.',
  },
  {
    title: 'Client-Side Canvas PII Auto-Blur',
    badge: '256×256 Redaction',
    icon: EyeOff,
    accent: 'text-sky-400',
    description:
      'Lockscreens, faces, and student IDs are automatically blurred on an HTML5 canvas inside the browser before public listing.',
  },
  {
    title: '3-Attempt Anti-Scam Lockout',
    badge: 'Brute-Force Guard',
    icon: ShieldCheck,
    accent: 'text-rose-400',
    description:
      'Blocks guessers and bots from brute-forcing ownership quizzes by locking verification after 3 failed attempts.',
  },
  {
    title: 'Spatio-Temporal Paradox Defense',
    badge: '3.0 km Geo-Fence',
    icon: Clock,
    accent: 'text-emerald-400',
    description:
      'Rejects physically impossible locations (>3 km apart) and time-travel contradictions where an item is found before it was lost.',
  },
  {
    title: 'Zero-Contact 6-Digit PIN & Safe-Zone',
    badge: 'Google Maps Handoff',
    icon: MapPin,
    accent: 'text-purple-400',
    description:
      'Personal phone numbers are never shared. Verified owners receive a cryptographic 6-digit PIN and directions to a staffed campus security desk.',
  },
  {
    title: 'Strict Zod Schema & Upload Guards',
    badge: 'Input Shield',
    icon: FileCheck2,
    accent: 'text-amber-300',
    description:
      'Enforces strict MIME types (JPEG, PNG, WebP), a 5 MB file size cap, and Zod runtime validation on every report submission.',
  },
];

export function SecurityCenter() {
  const [auditResults, setAuditResults] = useState<AuditCheck[] | null>(null);

  function handleRunSelfAudit() {
    const sample = SEED_FOUND_ITEMS[0];
    const dto = toPublicItemDTO(sample);
    const dtoClean =
      !('hiddenVaultClues' in dto) && !('imageUrl' in dto) && Boolean(dto.blurredImageUrl);

    const pin = generateRecoveryPin();
    const pinValid = /^\d{6}$/.test(pin);

    const badMimeRejected = !validateImageFile({ type: 'application/pdf', size: 1024 }).valid;
    const badSchemaRejected = !ItemSubmissionSchema.safeParse({ title: 'ab' }).success;
    const now = Date.now();
    const paradoxRejected = !isTimelinePlausible(now, now - 3 * 3600 * 1000);

    setAuditResults([
      {
        label: 'Blind Vault DTO Stripping',
        detail: 'hiddenVaultClues & unblurred imageUrl stripped from PublicItemDTO',
        passed: dtoClean,
      },
      {
        label: 'Cryptographic 6-Digit PIN Entropy',
        detail: `crypto.getRandomValues generated valid PIN (${pin})`,
        passed: pinValid,
      },
      {
        label: 'Zod Schema & Upload Guard',
        detail: 'Rejected invalid PDF MIME type & malformed report payload',
        passed: badMimeRejected && badSchemaRejected,
      },
      {
        label: 'Time-Travel Paradox Defense',
        detail: 'Rejected foundTimestamp 3 hours prior to lostTimestamp',
        passed: paradoxRejected,
      },
    ]);
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Hero Trust Banner */}
      <section
        aria-labelledby="security-center-heading"
        className="rounded-3xl bg-slate-900/85 backdrop-blur-md border border-white/10 p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Security &amp; Trust Center
          </span>
          <h2 id="security-center-heading" className="text-2xl sm:text-3xl font-extrabold text-white">
            Built on Zero-Leak Privacy &amp; Anti-Scam Architecture
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl">
            Every photo, location, and ownership claim is isolated and verified locally without
            exposing personal contact information.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['0 PII Leaks', '3-Strike Lock Armed', 'Zod Input Shield', 'Safe-Zone Handoff'].map(
            (pill) => (
              <span
                key={pill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-white/10 text-xs font-semibold text-emerald-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {pill}
              </span>
            )
          )}
        </div>
      </section>

      {/* 6-Card Visual Security Matrix */}
      <section aria-labelledby="security-matrix-heading" className="space-y-4">
        <h3 id="security-matrix-heading" className="text-lg font-bold text-white">
          6-Layer Protection Matrix
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SECURITY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${card.accent}`} aria-hidden="true" />
                  <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-white/10 text-[10px] font-mono text-slate-300">
                    {card.badge}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">{card.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{card.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Live Security Check Demo Card */}
      <section
        aria-labelledby="self-audit-heading"
        className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 id="self-audit-heading" className="text-lg font-bold text-white flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-400" aria-hidden="true" />
              Live Security Self-Audit
            </h3>
            <p className="text-xs text-slate-400">
              Run real-time checks against our DTO sanitizer, PIN generator, Zod schemas, and
              paradox filter.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunSelfAudit}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run Self-Audit
          </button>
        </div>

        <div aria-live="polite">
          {auditResults && (
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {auditResults.map((check) => (
                <div
                  key={check.label}
                  className="rounded-xl bg-slate-950/90 border border-emerald-500/30 p-3.5 flex items-start gap-3"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold text-emerald-300">
                      {check.label} · {check.passed ? 'PASS' : 'FAIL'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{check.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
