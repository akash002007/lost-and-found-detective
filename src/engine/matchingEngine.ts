import { Coordinates, ItemSubmission, PublicItemDTO, StoredItem } from '../schemas/itemSchemas';
import { NAMED_PALETTE } from './imageAnalyzer';
import { toPublicItemDTO } from './verificationAgent';

export const MAX_DISTANCE_KM = 3.0;
export const TIMELINE_GRACE_MS = 3600 * 1000;

const EARTH_RADIUS_KM = 6371;
const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'was',
  'were', 'has', 'have', 'had', 'are', 'but', 'not', 'you', 'your',
  'my', 'our', 'left', 'lost', 'found', 'item', 'inside', 'outside',
]);

export interface ForensicBreakdown {
  visualColorScore: number;
  semanticTextScore: number;
  spatioTemporalScore: number;
  categoryBrandScore: number;
}

export interface CandidateMatch {
  item: PublicItemDTO;
  confidence: number;
  distanceKm: number;
  breakdown: ForensicBreakdown;
}

export interface DetectiveTelemetry {
  totalDatabaseItems: number;
  candidatesAfterGeoTimeFilter: number;
  eliminatedByTimeParadox: number;
  eliminatedByDistance: number;
  computationMs: number;
}

export interface MatchPipelineResult {
  telemetry: DetectiveTelemetry;
  matches: CandidateMatch[];
}

/** Computes Haversine great-circle distance in kilometers between two coordinates. */
export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Rejects Time-Travel Paradoxes where foundTimestamp precedes lostTimestamp by > 1 hour. */
export function isTimelinePlausible(lostTimestamp: number, foundTimestamp: number): boolean {
  return foundTimestamp >= lostTimestamp - TIMELINE_GRACE_MS;
}

/** Tokenizes text into normalized, stopword-filtered terms. */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

/** Computes term-frequency cosine similarity between two token arrays (0..1). */
export function computeCosineSimilarity(tokensA: string[], tokensB: string[]): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const freqA = new Map<string, number>();
  const freqB = new Map<string, number>();
  for (const t of tokensA) freqA.set(t, (freqA.get(t) ?? 0) + 1);
  for (const t of tokensB) freqB.set(t, (freqB.get(t) ?? 0) + 1);

  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const [term, countA] of freqA) {
    magA += countA * countA;
    dot += countA * (freqB.get(term) ?? 0);
  }
  for (const countB of freqB.values()) magB += countB * countB;
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function resolveColors(item: Pick<ItemSubmission, 'colorTags' | 'title' | 'description'>): string[] {
  if (item.colorTags.length > 0) return item.colorTags.map((c) => c.toLowerCase());
  const text = `${item.title} ${item.description}`.toLowerCase();
  return NAMED_PALETTE.map((c) => c.name).filter((name) => text.includes(name));
}

/** Computes Jaccard overlap between two color tag sets (0..1). */
export function computeColorOverlap(colorsA: string[], colorsB: string[]): number {
  if (colorsA.length === 0 || colorsB.length === 0) return 0.35;
  const setA = new Set(colorsA.map((c) => c.toLowerCase()));
  const setB = new Set(colorsB.map((c) => c.toLowerCase()));
  let intersection = 0;
  for (const c of setA) {
    if (setB.has(c)) intersection++;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

const BRAND_KEYWORDS = ['iphone', 'apple', 'macbook', 'samsung', 'sony', 'nike', 'usb-c', 'magsafe', 'rfid'];

function computeCategoryBrandScore(lostItem: ItemSubmission, foundItem: StoredItem): number {
  const catBase = lostItem.category === foundItem.category ? 0.8 : 0.1;
  const textA = `${lostItem.title} ${lostItem.description}`.toLowerCase();
  const textB = `${foundItem.title} ${foundItem.description}`.toLowerCase();
  const brandHit = BRAND_KEYWORDS.some((kw) => textA.includes(kw) && textB.includes(kw));
  return Math.min(1, catBase + (brandHit ? 0.2 : 0));
}

function scoreCandidate(
  lostItem: ItemSubmission,
  foundItem: StoredItem,
  distanceKm: number
): CandidateMatch {
  const lostTokens = tokenize(`${lostItem.title} ${lostItem.description}`);
  const foundTokens = tokenize(`${foundItem.title} ${foundItem.description}`);
  const semantic = computeCosineSimilarity(lostTokens, foundTokens);
  const visualColor = computeColorOverlap(resolveColors(lostItem), resolveColors(foundItem));
  const categoryBrand = computeCategoryBrandScore(lostItem, foundItem);
  const spatioTemporal = Math.max(0, 1 - distanceKm / MAX_DISTANCE_KM);

  const weighted =
    semantic * 0.4 +
    categoryBrand * 0.25 +
    visualColor * 0.2 +
    spatioTemporal * 0.15;

  return {
    item: toPublicItemDTO(foundItem),
    confidence: Math.round(Math.min(99, Math.max(1, weighted * 100))),
    distanceKm: Number(distanceKm.toFixed(2)),
    breakdown: {
      visualColorScore: Math.round(visualColor * 100),
      semanticTextScore: Math.round(semantic * 100),
      spatioTemporalScore: Math.round(spatioTemporal * 100),
      categoryBrandScore: Math.round(categoryBrand * 100),
    },
  };
}

/**
 * Two-stage forensic matching pipeline:
 * Stage 1 filters opposite-status items, time-travel paradoxes, and > 3km distance.
 * Stage 2 computes 4-factor forensic scores and returns live Detective Telemetry.
 */
export function findCandidateMatches(
  lostItem: ItemSubmission,
  databaseItems: StoredItem[]
): MatchPipelineResult {
  const start = performance.now();
  const oppositeTarget = lostItem.reportType === 'LOST' ? 'FOUND' : 'LOST';
  const candidates = databaseItems.filter(
    (item) => item.reportType === oppositeTarget && item.status === 'OPEN'
  );

  let eliminatedByTimeParadox = 0;
  let eliminatedByDistance = 0;
  const stage1: Array<{ item: StoredItem; distanceKm: number }> = [];

  for (const candidate of candidates) {
    if (!isTimelinePlausible(lostItem.timestamp, candidate.timestamp)) {
      eliminatedByTimeParadox++;
      continue;
    }
    const distanceKm = haversineDistanceKm(lostItem.coordinates, candidate.coordinates);
    if (distanceKm > MAX_DISTANCE_KM) {
      eliminatedByDistance++;
      continue;
    }
    stage1.push({ item: candidate, distanceKm });
  }

  const matches = stage1
    .map(({ item, distanceKm }) => scoreCandidate(lostItem, item, distanceKm))
    .filter((m) => m.confidence >= 22)
    .sort((a, b) => b.confidence - a.confidence);

  return {
    telemetry: {
      totalDatabaseItems: candidates.length,
      candidatesAfterGeoTimeFilter: stage1.length,
      eliminatedByTimeParadox,
      eliminatedByDistance,
      computationMs: Number((performance.now() - start).toFixed(2)),
    },
    matches,
  };
}
