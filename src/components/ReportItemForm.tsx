import { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import { Camera, Mic, MicOff, PhoneOff, Upload } from 'lucide-react';
import { CAMPUS_ZONES, SAMPLE_LOST_CASE } from '../data/seedData';
import { analyzeImageFile } from '../engine/imageAnalyzer';
import {
  HiddenVaultClue,
  ItemCategory,
  ItemSubmission,
  ItemSubmissionSchema,
  ReportType,
} from '../schemas/itemSchemas';

interface ReportItemFormProps {
  initialMode?: ReportType;
  autoFillNonce?: number;
  autoFillVariant?: 'phone' | 'wallet';
  selectedZoneIdx?: number;
  onZoneChange?: (idx: number) => void;
  onSubmitReport: (submission: ItemSubmission) => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const CATEGORIES: Array<{ value: ItemCategory; label: string }> = [
  { value: 'smartphone', label: 'Smartphone' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'charger', label: 'Laptop Charger' },
  { value: 'keys', label: 'Keys / Fob' },
  { value: 'id_card', label: 'Student ID' },
  { value: 'earbuds', label: 'Wireless Earbuds' },
  { value: 'other', label: 'Other' },
];

const DEFAULT_CLUES: HiddenVaultClue[] = [
  { key: 'detail_1', prompt: 'What distinctive mark or sticker is on the item?', answer: '' },
  { key: 'detail_2', prompt: 'What is inside or on the screen/back of the item?', answer: '' },
  { key: 'detail_3', prompt: 'What specific color or accessory is attached?', answer: '' },
];

export function ReportItemForm({
  initialMode = 'LOST',
  autoFillNonce = 0,
  autoFillVariant = 'phone',
  selectedZoneIdx,
  onZoneChange,
  onSubmitReport,
}: ReportItemFormProps) {
  const [reportType, setReportType] = useState<ReportType>(initialMode);
  const [proxyMode, setProxyMode] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ItemCategory>('smartphone');
  const [colorTagsText, setColorTagsText] = useState('');
  const [zoneIdx, setZoneIdx] = useState(0);
  const [hoursAgo, setHoursAgo] = useState(3);
  const [alternateContactEmail, setAlternateContactEmail] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [blurredImageUrl, setBlurredImageUrl] = useState<string | undefined>();
  const [clues, setClues] = useState<HiddenVaultClue[]>(DEFAULT_CLUES);
  const [isListening, setIsListening] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setReportType(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (selectedZoneIdx !== undefined) {
      setZoneIdx(selectedZoneIdx);
    }
  }, [selectedZoneIdx]);

  useEffect(() => {
    if (autoFillNonce > 0) {
      if (autoFillVariant === 'wallet') {
        handleAutoFillWalletSample();
      } else {
        handleAutoFillSample();
      }
    }
  }, [autoFillNonce, autoFillVariant]);

  function handleAutoFillWalletSample() {
    setReportType('LOST');
    setProxyMode(false);
    setTitle('Lost Brown Bifold Leather Wallet');
    setDescription(
      'Dropped my worn brown leather wallet near Student Union Cafe patio. Contains Metro Pass and Bean Counter punch card.'
    );
    setCategory('wallet');
    setColorTagsText('brown, tan');
    setZoneIdx(1);
    onZoneChange?.(1);
    setHoursAgo(6);
    setAlternateContactEmail('');
    setErrorMsg(null);
    setStatusMsg('Sample Lost Wallet loaded! Click "Run Detective Match" to scan the vault.');
  }

  function handleAutoFillSample() {
    setReportType('LOST');
    setProxyMode(true);
    setTitle(SAMPLE_LOST_CASE.title);
    setDescription(SAMPLE_LOST_CASE.description);
    setCategory(SAMPLE_LOST_CASE.category);
    setColorTagsText(SAMPLE_LOST_CASE.colorTags.join(', '));
    setZoneIdx(0);
    setHoursAgo(4);
    setAlternateContactEmail(SAMPLE_LOST_CASE.alternateContactEmail ?? '');
    setImageUrl(undefined);
    setBlurredImageUrl(undefined);
    setErrorMsg(null);
    setStatusMsg('Sample Lost Case loaded! Click "Run Detective Match" to scan the vault.');
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const result = await analyzeImageFile(file);
      setImageUrl(result.resizedDataUrl);
      setBlurredImageUrl(result.blurredPreviewUrl);
      if (result.dominantColors.length > 0) {
        setColorTagsText(result.dominantColors.join(', '));
      }
      setStatusMsg(
        `Canvas analyzed 256×256 image. Detected colors: ${result.dominantColors.join(', ')}.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image analysis failed.');
    }
  }

  function handleVoiceInput() {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Recognition) {
      setErrorMsg('Web Speech API is not supported in this browser. Please type your description.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  }

  function handleClueChange(index: number, field: 'prompt' | 'answer', value: string) {
    setClues((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const zone = CAMPUS_ZONES[zoneIdx] ?? CAMPUS_ZONES[0];
    const colorTags = colorTagsText
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2);

    const payload: ItemSubmission = {
      reportType,
      title,
      description,
      category,
      colorTags,
      coordinates: { lat: zone.lat, lng: zone.lng, label: zone.name },
      safeZoneName: zone.safeZone,
      timestamp: Date.now() - hoursAgo * 3600 * 1000,
      imageUrl: proxyMode ? undefined : imageUrl,
      blurredImageUrl: proxyMode ? undefined : blurredImageUrl,
      alternateContactEmail: proxyMode ? alternateContactEmail : undefined,
      hiddenVaultClues: reportType === 'FOUND' ? clues : undefined,
    };

    const parsed = ItemSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Please check all required fields.');
      return;
    }
    onSubmitReport(parsed.data);
  }

  return (
    <section
      aria-labelledby="intake-heading"
      className="bg-slate-900/80 backdrop-blur-md border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xl shadow-black/25"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="intake-heading" className="text-base font-semibold text-white">
            Report Lost or Found Item
          </h2>
          <p className="text-[11px] text-slate-400">
            Zero-API local processing · PII blurred automatically
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
          {(['LOST', 'FOUND'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setReportType(type)}
              className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
                reportType === type
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {type === 'LOST' ? 'I Lost Something' : 'I Found Something'}
            </button>
          ))}
        </div>

        {reportType === 'LOST' && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center gap-2.5">
              <PhoneOff className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-slate-200">
                  &ldquo;Lost My Phone&rdquo; No-Photo Proxy Mode
                </p>
                <p className="text-[11px] text-slate-400">
                  Route recovery alerts to a trusted friend&rsquo;s email
                </p>
              </div>
            </div>
            <input
              id="proxy-mode-toggle"
              type="checkbox"
              checked={proxyMode}
              onChange={(e) => setProxyMode(e.target.checked)}
              aria-label="Enable Lost My Phone No-Photo Proxy Mode"
              className="h-4 w-4 accent-amber-400 rounded"
            />
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="item-title" className="block text-xs font-medium text-slate-300 mb-1.5">
              Item Title
            </label>
            <input
              id="item-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Navy Smartphone or Brown Wallet"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="item-category" className="block text-xs font-medium text-slate-300 mb-1.5">
              Category
            </label>
            <select
              id="item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ItemCategory)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="item-description" className="text-xs font-medium text-slate-300">
              Detailed Description
            </label>
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label="Speak item details"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                isListening
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isListening ? (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isListening ? 'Listening...' : 'Speak Details'}
            </button>
          </div>
          <textarea
            id="item-description"
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe where it was last seen, stickers, case color, or contents..."
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white placeholder:text-slate-500"
          />
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 sm:col-span-5">
            <label htmlFor="campus-zone" className="block text-xs font-medium text-slate-300 mb-1">
              Campus Location
            </label>
            <select
              id="campus-zone"
              value={zoneIdx}
              onChange={(e) => {
                const next = Number(e.target.value);
                setZoneIdx(next);
                onZoneChange?.(next);
              }}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
            >
              {CAMPUS_ZONES.map((z, idx) => (
                <option key={z.name} value={idx}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-6 sm:col-span-4">
            <label htmlFor="time-ago" className="block text-xs font-medium text-slate-300 mb-1">
              Approximate Time
            </label>
            <select
              id="time-ago"
              value={hoursAgo}
              onChange={(e) => setHoursAgo(Number(e.target.value))}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
            >
              <option value={0.5}>30 mins ago</option>
              <option value={3}>3 hours ago</option>
              <option value={4}>4 hours ago</option>
              <option value={8}>8 hours ago</option>
            </select>
          </div>

          <div className="col-span-6 sm:col-span-3">
            <label htmlFor="color-tags" className="block text-xs font-medium text-slate-300 mb-1">
              Color Tags
            </label>
            <input
              id="color-tags"
              type="text"
              value={colorTagsText}
              onChange={(e) => setColorTagsText(e.target.value)}
              placeholder="navy, blue"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500"
            />
          </div>
        </div>

        {proxyMode && reportType === 'LOST' ? (
          <div>
            <label htmlFor="alternate-contact-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Buddy Routing Email (Alternate Contact)
            </label>
            <input
              id="alternate-contact-email"
              type="email"
              value={alternateContactEmail}
              onChange={(e) => setAlternateContactEmail(e.target.value)}
              placeholder="friend-laptop@campus.edu"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
            />
          </div>
        ) : (
          <div>
            <label htmlFor="photo-upload" className="block text-xs font-medium text-slate-300 mb-1.5">
              Item Photo (Canvas 256×256 Color &amp; Privacy Redaction)
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <label
                htmlFor="photo-upload"
                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-dashed border-slate-600 text-xs font-medium text-slate-300 transition-colors"
              >
                <Upload className="h-4 w-4 text-amber-400" aria-hidden="true" />
                Upload JPEG / PNG / WebP (max 5MB)
              </label>
              <input
                id="photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              {blurredImageUrl && (
                <div className="flex items-center gap-2 text-xs text-emerald-300">
                  <img
                    src={blurredImageUrl}
                    alt="Blurred public preview generated by Canvas"
                    className="h-12 w-12 rounded-lg object-cover border border-slate-700"
                  />
                  <span className="inline-flex items-center gap-1">
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Public Redaction Ready
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {reportType === 'FOUND' && (
          <fieldset className="space-y-3 p-4 rounded-xl bg-slate-950/90 border border-slate-800">
            <legend className="text-xs font-semibold text-amber-300 px-1">
              Blind Vault Clues (Hidden from Public — Used for 3-Question Quiz)
            </legend>
            {clues.map((clue, idx) => (
              <div key={clue.key} className="grid sm:grid-cols-2 gap-2">
                <div>
                  <label htmlFor={`clue-q-${idx}`} className="sr-only">
                    Secret Question {idx + 1}
                  </label>
                  <input
                    id={`clue-q-${idx}`}
                    type="text"
                    required
                    value={clue.prompt}
                    onChange={(e) => handleClueChange(idx, 'prompt', e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label htmlFor={`clue-a-${idx}`} className="sr-only">
                    Secret Answer {idx + 1}
                  </label>
                  <input
                    id={`clue-a-${idx}`}
                    type="text"
                    required
                    value={clue.answer}
                    onChange={(e) => handleClueChange(idx, 'answer', e.target.value)}
                    placeholder={`Expected secret answer #${idx + 1}`}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            ))}
          </fieldset>
        )}

        {statusMsg && (
          <p role="status" className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
            {statusMsg}
          </p>
        )}
        {errorMsg && (
          <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors"
        >
          {reportType === 'LOST' ? 'Run Detective Match' : 'Seal in Blind Vault'}
        </button>
      </form>
    </section>
  );
}
