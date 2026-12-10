import { SEED_FOUND_ITEMS } from '../data/seedData';
import { ItemSubmission, ItemSubmissionSchema, StoredItem } from '../schemas/itemSchemas';
import { isFirebaseConfigured } from './firebaseConfig';

const ITEMS_KEY = 'lfd_detective_items_v1';
const ATTEMPTS_KEY = 'lfd_quiz_attempts_v1';

let memoryItems: StoredItem[] | null = null;
let memoryAttempts: Record<string, number> = {};

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function getStorageMode(): 'firebase' | 'localStorage' {
  return isFirebaseConfigured() ? 'firebase' : 'localStorage';
}

/** Loads all stored items, seeding the 6 campus FOUND items on first run. */
export function getStoredItems(): StoredItem[] {
  if (!hasLocalStorage()) {
    if (!memoryItems) memoryItems = [...SEED_FOUND_ITEMS];
    return memoryItems;
  }
  const raw = window.localStorage.getItem(ITEMS_KEY);
  if (!raw) {
    window.localStorage.setItem(ITEMS_KEY, JSON.stringify(SEED_FOUND_ITEMS));
    return [...SEED_FOUND_ITEMS];
  }
  try {
    return JSON.parse(raw) as StoredItem[];
  } catch {
    return [...SEED_FOUND_ITEMS];
  }
}

function persistItems(items: StoredItem[]): void {
  if (!hasLocalStorage()) {
    memoryItems = items;
    return;
  }
  window.localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

/** Validates with Zod and persists a new LOST or FOUND report. */
export function saveItem(submission: ItemSubmission): StoredItem {
  const parsed = ItemSubmissionSchema.parse(submission);
  const idPrefix = parsed.reportType.toLowerCase();
  const newItem: StoredItem = {
    ...parsed,
    id: `${idPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status: 'OPEN',
    createdAt: Date.now(),
  };
  const current = getStoredItems();
  persistItems([newItem, ...current]);
  return newItem;
}

export function markItemClaimed(itemId: string): void {
  const updated = getStoredItems().map((item) =>
    item.id === itemId ? { ...item, status: 'CLAIMED' as const } : item
  );
  persistItems(updated);
}

export function getQuizAttempts(itemId: string): number {
  if (!hasLocalStorage()) return memoryAttempts[itemId] ?? 0;
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    return map[itemId] ?? 0;
  } catch {
    return 0;
  }
}

export function incrementQuizAttempts(itemId: string): number {
  const nextCount = getQuizAttempts(itemId) + 1;
  if (!hasLocalStorage()) {
    memoryAttempts[itemId] = nextCount;
    return nextCount;
  }
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[itemId] = nextCount;
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
  return nextCount;
}

export function resetQuizAttempts(itemId: string): void {
  if (!hasLocalStorage()) {
    delete memoryAttempts[itemId];
    return;
  }
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    delete map[itemId];
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function resetDemoDatabase(): StoredItem[] {
  const fresh = [...SEED_FOUND_ITEMS];
  persistItems(fresh);
  if (hasLocalStorage()) {
    window.localStorage.removeItem(ATTEMPTS_KEY);
  }
  memoryAttempts = {};
  return fresh;
}
