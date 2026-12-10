import { PublicItemDTO, StoredItem } from '../schemas/itemSchemas';

export const MAX_QUIZ_ATTEMPTS = 3;
export const PASSING_SCORE = 2;

export interface VerificationQuestion {
  id: string;
  key: string;
  prompt: string;
}

export interface QuestionGrade {
  id: string;
  prompt: string;
  correct: boolean;
}

export interface QuizGradeResult {
  passed: boolean;
  score: number;
  total: number;
  attemptsUsed: number;
  attemptsRemaining: number;
  locked: boolean;
  recoveryPin?: string;
  questionResults: QuestionGrade[];
}

export function toPublicItemDTO(item: StoredItem): PublicItemDTO {
  return {
    id: item.id,
    reportType: item.reportType,
    title: item.title,
    description: item.description,
    category: item.category,
    colorTags: [...item.colorTags],
    coordinates: { ...item.coordinates },
    timestamp: item.timestamp,
    blurredImageUrl: item.blurredImageUrl,
    safeZoneName: item.safeZoneName,
    status: item.status,
    createdAt: item.createdAt,
  };
}

/** Dynamically generates 3 targeted verification questions without leaking answers. */
export function generateVerificationQuiz(item: StoredItem): VerificationQuestion[] {
  const clues = item.hiddenVaultClues ?? [];
  return clues.slice(0, 3).map((clue, index) => ({
    id: `${item.id}-q${index + 1}`,
    key: clue.key,
    prompt: clue.prompt,
  }));
}

/** Normalizes text for deterministic fuzzy answer comparison. */
export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshteinDistance(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

/** Compares user answer against expected secret clue using token overlap and edit distance. */
export function isAnswerMatch(userAnswer: string, expectedAnswer: string): boolean {
  const normUser = normalizeAnswer(userAnswer);
  const normExpected = normalizeAnswer(expectedAnswer);
  if (!normUser || !normExpected) return false;
  if (normUser === normExpected || normUser.includes(normExpected)) return true;

  const expectedTokens = normExpected.split(' ');
  const userTokens = new Set(normUser.split(' '));
  let matched = 0;
  for (const token of expectedTokens) {
    const fuzzyHit = Array.from(userTokens).some(
      (u) => u === token || (token.length >= 4 && levenshteinDistance(u, token) <= 1)
    );
    if (fuzzyHit) matched++;
  }
  return matched / expectedTokens.length >= 0.65;
}

/** Generates a cryptographically random 6-digit Recovery PIN. */
export function generateRecoveryPin(): string {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  const pin = 100000 + (buffer[0] % 900000);
  return String(pin);
}

/** Grades a 3-question ownership quiz and enforces the 3-attempt anti-brute-force lock. */
export function gradeVerificationAttempt(
  item: StoredItem,
  answers: Record<string, string>,
  previousAttempts: number
): QuizGradeResult {
  const clues = (item.hiddenVaultClues ?? []).slice(0, 3);
  if (previousAttempts >= MAX_QUIZ_ATTEMPTS) {
    return {
      passed: false,
      score: 0,
      total: clues.length,
      attemptsUsed: previousAttempts,
      attemptsRemaining: 0,
      locked: true,
      questionResults: [],
    };
  }

  const questionResults: QuestionGrade[] = clues.map((clue, idx) => {
    const qId = `${item.id}-q${idx + 1}`;
    const userText = answers[qId] ?? answers[clue.key] ?? '';
    return { id: qId, prompt: clue.prompt, correct: isAnswerMatch(userText, clue.answer) };
  });

  const score = questionResults.filter((r) => r.correct).length;
  const attemptsUsed = previousAttempts + 1;
  const passed = score >= PASSING_SCORE;
  const locked = !passed && attemptsUsed >= MAX_QUIZ_ATTEMPTS;

  return {
    passed,
    score,
    total: clues.length,
    attemptsUsed,
    attemptsRemaining: Math.max(0, MAX_QUIZ_ATTEMPTS - attemptsUsed),
    locked,
    recoveryPin: passed ? generateRecoveryPin() : undefined,
    questionResults,
  };
}
