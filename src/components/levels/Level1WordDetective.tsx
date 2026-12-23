import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Search,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { sound } from '../../utils/sound';
import { LevelCompleteBanner } from '../LevelCompleteBanner';

const QUESTION_TIME = 30;

export const Level1WordDetective: React.FC = () => {
  const { state, bank, navigate, recordEvent, completeLevel, restartLevel } = useGame();
  const questions = bank.level1;
  const levelProg = state.levels[1];

  const [index, setIndex] = useState(0);
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [revealedHints, setRevealedHints] = useState<number[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [attempts, setAttempts] = useState(0); // failed attempts on current question
  const [status, setStatus] = useState<'active' | 'correct' | 'revealed'>('active');
  const [feedback, setFeedback] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [finished, setFinished] = useState(false);

  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const q = questions[index];
  const answerChars = useMemo(() => (q ? q.answer.toUpperCase().split('') : []), [q]);
  const maskedSet = useMemo(() => new Set(q?.maskedIndices ?? []), [q]);

  const editableIndices = useMemo(
    () =>
      answerChars
        .map((_, i) => i)
        .filter((i) => maskedSet.has(i) && !revealedHints.includes(i)),
    [answerChars, maskedSet, revealedHints]
  );

  // Reset per-question state
  const initQuestion = useCallback(() => {
    setInputs({});
    setRevealedHints([]);
    setHintUsed(false);
    setAttempts(0);
    setStatus('active');
    setFeedback('');
    setTimeLeft(QUESTION_TIME);
  }, []);

  // Focus first empty editable box when question changes
  useEffect(() => {
    if (status !== 'active' || finished) return;
    const first = editableIndices[0];
    if (first !== undefined) {
      window.setTimeout(() => inputRefs.current[first]?.focus(), 80);
    }
  }, [index, status, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  // Countdown timer
  useEffect(() => {
    if (!state.settings.timersEnabled || status !== 'active' || finished || !q) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          // Time up → reveal answer
          sound.incorrect();
          recordEvent({
            levelId: 1,
            questionKey: q.id,
            points: 0,
            isCorrect: false,
            hintUsed,
            elapsedSec: QUESTION_TIME,
          });
          setStatus('revealed');
          setFeedback(`Time’s up! The recovered answer is ${q.answer}.`);
          return 0;
        }
        if (prev <= 6) sound.tick();
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.settings.timersEnabled, status, finished, q, hintUsed, recordEvent]);

  const getAttemptedWord = () =>
    answerChars
      .map((ch, i) => {
        if (!maskedSet.has(i) || revealedHints.includes(i)) return ch;
        return (inputs[i] ?? '').toUpperCase();
      })
      .join('');

  const handleBoxChange = (pos: number, raw: string) => {
    if (status !== 'active') return;
    const letter = raw.replace(/[^a-zA-Z]/g, '').slice(-1).toUpperCase();
    sound.keyType();
    setInputs((prev) => ({ ...prev, [pos]: letter }));
    if (letter) {
      const nextPos = editableIndices.find((i) => i > pos);
      if (nextPos !== undefined) {
        inputRefs.current[nextPos]?.focus();
      }
    }
  };

  const handleBoxKeyDown = (pos: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!inputs[pos]) {
        const prevEditable = [...editableIndices].reverse().find((i) => i < pos);
        if (prevEditable !== undefined) {
          e.preventDefault();
          setInputs((prev) => ({ ...prev, [prevEditable]: '' }));
          inputRefs.current[prevEditable]?.focus();
        }
      }
    } else if (e.key === 'ArrowLeft') {
      const prevEditable = [...editableIndices].reverse().find((i) => i < pos);
      if (prevEditable !== undefined) inputRefs.current[prevEditable]?.focus();
    } else if (e.key === 'ArrowRight') {
      const nextEditable = editableIndices.find((i) => i > pos);
      if (nextEditable !== undefined) inputRefs.current[nextEditable]?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (status === 'active') handleCheck();
      else handleNext();
    }
  };

  const handleCheck = () => {
    if (!q || status !== 'active') return;
    const guess = getAttemptedWord();
    if (guess.length < answerChars.length) {
      setFeedback('Fill every missing letter box before checking your clue.');
      sound.incorrect();
      return;
    }

    if (guess === q.answer.toUpperCase()) {
      sound.correct();
      const points = hintUsed ? 25 : attempts === 0 ? 100 : 50;
      recordEvent({
        levelId: 1,
        questionKey: q.id,
        points,
        isCorrect: true,
        hintUsed,
        evidenceItem: `Clue #${q.clueNumber}: ${q.answer}`,
        elapsedSec: state.settings.timersEnabled ? QUESTION_TIME - timeLeft : 0,
      });
      setStatus('correct');
      setFeedback(`Case clue cracked! +${points} points`);
    } else {
      sound.incorrect();
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 2) {
        recordEvent({
          levelId: 1,
          questionKey: q.id,
          points: 0,
          isCorrect: false,
          hintUsed,
          elapsedSec: state.settings.timersEnabled ? QUESTION_TIME - timeLeft : 0,
        });
        setStatus('revealed');
        setFeedback(`Incorrect. Both attempts used — answer revealed: ${q.answer}.`);
      } else {
        setFeedback('Not quite right, Detective! Check the letters and try your second attempt (50 pts).');
      }
    }
  };

  const handleHint = () => {
    if (!q || status !== 'active') return;
    const missing = editableIndices.find((i) => !inputs[i] || inputs[i].toUpperCase() !== answerChars[i]);
    if (missing !== undefined) {
      sound.click();
      setRevealedHints((prev) => [...prev, missing]);
      setInputs((prev) => ({ ...prev, [missing]: answerChars[missing] }));
      setHintUsed(true);
      setFeedback(`Hint revealed! Letter “${answerChars[missing]}” filled. Correct answer now awards 25 pts.`);
    }
  };

  const handleSkip = () => {
    if (!q || status !== 'active') return;
    sound.click();
    recordEvent({
      levelId: 1,
      questionKey: q.id,
      points: 0,
      isCorrect: false,
      hintUsed,
      elapsedSec: state.settings.timersEnabled ? QUESTION_TIME - timeLeft : 0,
    });
    setStatus('revealed');
    setFeedback(`Clue skipped (0 pts). The answer was ${q.answer}.`);
  };

  const handleNext = () => {
    sound.click();
    if (index + 1 >= questions.length) {
      completeLevel(1, { evidenceItem: 'Recovered Field Notes' });
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      initQuestion();
    }
  };

  const handleReplay = () => {
    restartLevel(1);
    setIndex(0);
    initQuestion();
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LevelCompleteBanner
          headline={`${questions.length} CLUES RECOVERED!`}
          subline="Excellent detective work! You decoded every hidden clue from “Little Things Matter” and unlocked Case 02."
          evidenceName="Field Notes"
          score={levelProg.score}
          correct={levelProg.correct}
          incorrect={levelProg.incorrect}
          nextLabel="Proceed to Level 02: Vocabulary Evidence"
          nextScreen="level2"
          onNavigate={navigate}
          onReplay={handleReplay}
        />
      </div>
    );
  }

  const tierLabel =
    q.hideRatio <= 0.45
      ? 'Tier I • ~40% Hidden'
      : q.hideRatio <= 0.67
      ? 'Tier II • ~60% Hidden'
      : 'Tier III • ~72% Hidden';

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate('dashboard')}
          className="btn-ghost flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Board
        </button>

        <div className="text-center">
          <div className="font-mono-code text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
            Case 01 • Word Detective
          </div>
          <h1 className="font-display text-xl font-bold text-white sm:text-2xl">Crack the Hidden Word</h1>
        </div>

        <div className="flex items-center gap-2">
          {state.settings.timersEnabled && (
            <div
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-code text-sm font-bold ${
                timeLeft <= 8
                  ? 'border-rose-400 bg-rose-500/20 text-rose-200 animate-pulse'
                  : 'border-sky-400/40 bg-sky-400/10 text-sky-200'
              }`}
            >
              <Clock className="h-4 w-4" />
              {timeLeft}s
            </div>
          )}
          <div className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono-code text-sm font-bold text-amber-200">
            {index + 1}/{questions.length}
          </div>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-900">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all duration-500"
          style={{ width: `${((index + (status !== 'active' ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Active Evidence Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
          className="evidence-panel rounded-3xl p-6 sm:p-9"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/20 pb-3">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-amber-300" />
              <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                CASE CLUE #{String(q.clueNumber).padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
                {q.category}
              </span>
              <span className="rounded-full border border-slate-600/60 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                {tierLabel}
              </span>
            </div>
          </div>

          {/* Question */}
          <h2 className="projector-text-xl mt-6 text-center text-lg font-bold leading-relaxed text-white sm:text-2xl">
            {q.question}
          </h2>

          {/* Individual Letter Boxes */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {answerChars.map((ch, i) => {
              const isMasked = maskedSet.has(i);
              const isHinted = revealedHints.includes(i);
              const isResolved = status === 'correct' || status === 'revealed';

              if (!isMasked || isHinted || isResolved) {
                return (
                  <div
                    key={i}
                    className={`flex h-12 w-10 items-center justify-center rounded-xl border-2 font-mono-code text-xl font-extrabold shadow-inner sm:h-14 sm:w-12 sm:text-2xl ${
                      status === 'correct'
                        ? 'border-emerald-400 bg-emerald-400/15 text-emerald-200'
                        : status === 'revealed' && isMasked
                        ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                        : isHinted
                        ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                        : 'border-slate-600/80 bg-slate-900/90 text-slate-100'
                    }`}
                  >
                    {ch}
                  </div>
                );
              }

              return (
                <input
                  key={i}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  maxLength={1}
                  value={inputs[i] ?? ''}
                  onChange={(e) => handleBoxChange(i, e.target.value)}
                  onKeyDown={(e) => handleBoxKeyDown(i, e)}
                  aria-label={`Letter ${i + 1} of hidden word`}
                  className="h-12 w-10 rounded-xl border-2 border-amber-400/70 bg-slate-950/90 text-center font-mono-code text-xl font-extrabold uppercase text-amber-300 outline-none transition focus:scale-105 focus:border-sky-400 focus:ring-4 focus:ring-sky-400/20 sm:h-14 sm:w-12 sm:text-2xl"
                />
              );
            })}
          </div>

          <p className="mt-3 text-center font-mono-code text-xs text-slate-400">
            {q.answer.length} letters • Type directly into the glowing amber boxes • Attempts left: {Math.max(0, 2 - attempts)}
          </p>

          {/* Hint Text */}
          {hintUsed && status === 'active' && (
            <div className="mt-4 rounded-xl border border-sky-400/30 bg-sky-400/10 px-4 py-2.5 text-center text-sm text-sky-100">
              <span className="font-bold text-sky-300">Clue Hint: </span>
              {q.hint}
            </div>
          )}

          {/* Feedback Area */}
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-5 rounded-2xl border p-4 text-sm sm:text-base ${
                status === 'correct'
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                  : status === 'revealed'
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                  : 'border-rose-400/45 bg-rose-500/15 text-rose-100'
              }`}
            >
              <div className="flex items-start gap-2.5 font-bold">
                {status === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                )}
                <div>
                  <div>{feedback}</div>
                  {(status === 'correct' || status === 'revealed') && (
                    <p className="mt-1.5 text-sm font-normal text-slate-200">{q.explanation}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {status === 'active' ? (
              <>
                <button
                  onClick={handleCheck}
                  className="btn-gold rounded-xl px-7 py-3 text-sm tracking-wide sm:text-base cursor-pointer"
                >
                  CHECK ANSWER
                </button>
                <button
                  onClick={handleHint}
                  className="btn-cyan flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold cursor-pointer"
                >
                  <Lightbulb className="h-4 w-4 text-amber-300" />
                  HINT (25 pts)
                </button>
                <button
                  onClick={handleSkip}
                  className="btn-ghost flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                  SKIP
                </button>
              </>
            ) : (
              <button
                onClick={handleNext}
                className="btn-gold flex items-center gap-2 rounded-xl px-8 py-3.5 text-base cursor-pointer"
              >
                {index + 1 >= questions.length ? 'FINISH CASE 01' : 'NEXT CLUE'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
