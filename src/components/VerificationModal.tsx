import { useEffect, useRef, useState, FormEvent } from 'react';
import { KeyRound, Lock, RotateCcw, ShieldAlert, Skull, X } from 'lucide-react';
import {
  generateVerificationQuiz,
  gradeVerificationAttempt,
  MAX_QUIZ_ATTEMPTS,
  QuizGradeResult,
} from '../engine/verificationAgent';
import { StoredItem } from '../schemas/itemSchemas';
import {
  getQuizAttempts,
  incrementQuizAttempts,
  markItemClaimed,
  resetQuizAttempts,
} from '../services/storageService';
import { SafeZoneHandoff } from './SafeZoneHandoff';

interface VerificationModalProps {
  item: StoredItem;
  onClose: () => void;
  onClaimed: () => void;
}

const SCAMMER_GUESSES = [
  'blue ocean waves',
  'apple logo sticker',
  'bottom left corner',
];

export function VerificationModal({ item, onClose, onClaimed }: VerificationModalProps) {
  const questions = generateVerificationQuiz(item);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState<number>(() => getQuizAttempts(item.id));
  const [grade, setGrade] = useState<QuizGradeResult | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const isLocked = attempts >= MAX_QUIZ_ATTEMPTS && !grade?.passed;

  function handleSimulateScammer() {
    const simulated: Record<string, string> = {};
    questions.forEach((q, idx) => {
      simulated[q.id] = SCAMMER_GUESSES[idx % SCAMMER_GUESSES.length];
    });
    setAnswers(simulated);
  }

  function handleResetAttempts() {
    resetQuizAttempts(item.id);
    setAttempts(0);
    setGrade(null);
    setAnswers({});
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isLocked || grade?.passed) return;
    const result = gradeVerificationAttempt(item, answers, attempts);
    const nextAttempts = incrementQuizAttempts(item.id);
    setAttempts(nextAttempts);
    setGrade(result);
    if (result.passed) {
      markItemClaimed(item.id);
      onClaimed();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <dialog
        open
        aria-modal="true"
        aria-labelledby="verify-modal-title"
        className="w-full max-w-xl bg-slate-900 text-slate-100 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden m-auto p-0"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div>
            <h2 id="verify-modal-title" className="text-base font-bold text-white flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Blind Vault Ownership Quiz
            </h2>
            <p className="text-xs text-slate-400">{item.title}</p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close verification modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {grade?.passed ? (
            <SafeZoneHandoff item={item} grade={grade} />
          ) : isLocked ? (
            <div aria-live="polite" className="p-5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-center space-y-3">
              <Lock className="h-7 w-7 text-rose-400 mx-auto" aria-hidden="true" />
              <h3 className="text-sm font-bold text-rose-200">
                Verification Locked (3/3 Attempts Used)
              </h3>
              <p className="text-xs text-rose-300/90">
                Anti-brute-force protection has locked this item. Visit Campus Security with photo ID.
              </p>
              <button
                type="button"
                onClick={handleResetAttempts}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Lockout (Judge Demo)
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                <span>Requires &ge; 2/3 correct · Attempts: {attempts}/{MAX_QUIZ_ATTEMPTS}</span>
                <button
                  type="button"
                  onClick={handleSimulateScammer}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-medium transition-colors"
                >
                  <Skull className="h-3.5 w-3.5" aria-hidden="true" />
                  Simulate Scammer Guess
                </button>
              </div>

              {questions.map((q, idx) => (
                <div key={q.id}>
                  <label htmlFor={q.id} className="block text-xs font-medium text-slate-200 mb-1.5">
                    {idx + 1}. {q.prompt}
                  </label>
                  <input
                    id={q.id}
                    type="text"
                    required
                    value={answers[q.id] ?? ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Type your answer..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              ))}

              {grade && !grade.passed && (
                <div aria-live="polite" className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-start gap-2 text-xs text-amber-200">
                  <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Matched {grade.score}/{grade.total} clues. {grade.attemptsRemaining} attempt
                    {grade.attemptsRemaining === 1 ? '' : 's'} remaining.
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors"
              >
                Submit Verification Answers
              </button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
