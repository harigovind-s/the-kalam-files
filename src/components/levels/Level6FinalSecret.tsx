import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FolderKey,
  Lock,
  LockOpen,
  Printer,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { LEVEL_META } from '../../data/questionBank';
import { sound } from '../../utils/sound';

export const Level6FinalSecret: React.FC = () => {
  const { state, bank, navigate, recordEvent, completeLevel, markCaseSolved } = useGame();
  const questions = bank.level6;
  const secretCode = bank.level6SecretCode.toUpperCase();

  const [index, setIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [shortInput, setShortInput] = useState('');
  const [unlockedLetters, setUnlockedLetters] = useState<string[]>(Array(questions.length).fill(''));
  const [status, setStatus] = useState<'active' | 'correct' | 'revealed'>('active');
  const [feedback, setFeedback] = useState('');
  const [phase, setPhase] = useState<'quiz' | 'terminal' | 'solved'>(
    state.caseSolved ? 'solved' : 'quiz'
  );
  const [codeInput, setCodeInput] = useState('');
  const [terminalError, setTerminalError] = useState('');

  const q = questions[index];

  const revealLetter = (letter: string) => {
    setUnlockedLetters((prev) => {
      const next = [...prev];
      next[index] = letter.toUpperCase();
      return next;
    });
  };

  const handleMcq = (optIdx: number) => {
    if (status !== 'active' || q.type !== 'mcq') return;
    setSelectedOpt(optIdx);
    const isCorrect = optIdx === q.correctIndex;
    revealLetter(q.codeLetter);

    if (isCorrect) {
      sound.correct();
      recordEvent({
        levelId: 6,
        questionKey: q.id,
        points: q.difficulty === 'challenging' ? 150 : 100,
        isCorrect: true,
        evidenceItem: `Cipher Letter ${q.codeLetter}`,
      });
      setStatus('correct');
      setFeedback(`Decrypted letter “${q.codeLetter}”! +${q.difficulty === 'challenging' ? 150 : 100} pts`);
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 6,
        questionKey: q.id,
        points: 0,
        isCorrect: false,
      });
      setStatus('revealed');
      setFeedback(`Recovered key letter “${q.codeLetter}” from archive. Correct answer: ${q.sampleAnswer}`);
    }
  };

  const handleShortAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'active' || q.type !== 'short-answer') return;
    const normalized = shortInput.trim().toLowerCase();
    if (!normalized) return;

    const matched = (q.acceptedKeywords ?? []).some((kw) => normalized.includes(kw.toLowerCase()));
    revealLetter(q.codeLetter);

    if (matched) {
      sound.correct();
      recordEvent({
        levelId: 6,
        questionKey: q.id,
        points: q.difficulty === 'challenging' ? 150 : 100,
        isCorrect: true,
        evidenceItem: `Cipher Letter ${q.codeLetter}`,
      });
      setStatus('correct');
      setFeedback(`Verified! Decrypted letter “${q.codeLetter}”! +${q.difficulty === 'challenging' ? 150 : 100} pts`);
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 6,
        questionKey: q.id,
        points: 0,
        isCorrect: false,
      });
      setStatus('revealed');
      setFeedback(`Archive key “${q.codeLetter}” logged. Expected clue: ${q.sampleAnswer}`);
    }
  };

  const handleNext = () => {
    sound.click();
    if (index + 1 >= questions.length) {
      setPhase('terminal');
    } else {
      setIndex((i) => i + 1);
      setSelectedOpt(null);
      setShortInput('');
      setStatus('active');
      setFeedback('');
    }
  };

  const handleUnlockVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (codeInput.trim().toUpperCase() === secretCode) {
      completeLevel(6, { bonusPoints: 500, evidenceItem: 'Declassified Kalam File' });
      markCaseSolved();
      setPhase('solved');
    } else {
      sound.incorrect();
      setTerminalError(`ACCESS DENIED. Combine the 10 glowing letters above: ${secretCode}`);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-58px)] scanlines">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('dashboard')}
            className="btn-ghost flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Board
          </button>

          <div className="text-center">
            <div className="font-mono-code text-xs font-bold tracking-[0.22em] text-sky-300 uppercase">
              Case 06 • Security Terminal
            </div>
            <h1 className="font-display text-xl font-bold text-amber-300 sm:text-2xl">
              THE FINAL SECRET
            </h1>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1 font-mono-code text-xs font-bold text-sky-200">
            {phase === 'solved' ? <LockOpen className="h-3.5 w-3.5 text-emerald-300" /> : <Lock className="h-3.5 w-3.5" />}
            {phase === 'solved' ? 'UNLOCKED' : 'ENCRYPTED'}
          </div>
        </div>

        {/* Decrypted Passcode Slots */}
        {phase !== 'solved' && (
          <div className="evidence-panel-cyan mb-6 rounded-2xl p-4 text-center">
            <div className="mb-2 font-mono-code text-[11px] font-bold tracking-[0.24em] text-sky-300 uppercase">
              Secret Vault Passcode Progress
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
              {unlockedLetters.map((letter, i) => (
                <div
                  key={i}
                  className={`flex h-10 w-9 items-center justify-center rounded-lg border font-mono-code text-lg font-extrabold sm:h-12 sm:w-11 sm:text-xl ${
                    letter
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200 shadow-[0_0_16px_rgba(245,185,66,0.28)]'
                      : 'border-slate-700 bg-slate-950/80 text-slate-600'
                  }`}
                >
                  {letter || '?'}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Phase 1: 10 Comprehension Questions */}
        {phase === 'quiz' && q && (
          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="evidence-panel rounded-3xl p-6 sm:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-sky-300" />
                  <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-sky-300 uppercase">
                    Security Prompt {index + 1} / {questions.length}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    q.difficulty === 'challenging'
                      ? 'border border-amber-400/50 bg-amber-400/15 text-amber-200'
                      : 'border border-slate-600 bg-slate-900 text-slate-300'
                  }`}
                >
                  {q.difficulty === 'challenging' ? '★ Challenging Analysis' : 'Comprehension'}
                </span>
              </div>

              <h2 className="projector-text-xl mt-6 text-lg font-bold leading-relaxed text-white sm:text-2xl">
                {q.question}
              </h2>

              {q.type === 'mcq' && q.options ? (
                <div className="mt-6 space-y-3">
                  {q.options.map((opt, optIdx) => {
                    const reveal = status !== 'active';
                    const isRight = optIdx === q.correctIndex;
                    const isPicked = selectedOpt === optIdx;
                    let cls =
                      'border-slate-700/80 bg-slate-950/75 text-slate-100 hover:border-amber-400/60 cursor-pointer';
                    if (reveal) {
                      if (isRight) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                      else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                      else cls = 'border-slate-800 bg-slate-950/40 text-slate-500';
                    }
                    return (
                      <button
                        key={opt}
                        disabled={reveal}
                        onClick={() => handleMcq(optIdx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left text-sm font-semibold transition sm:text-base ${cls}`}
                      >
                        <span>{opt}</span>
                        {reveal && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />}
                        {reveal && isPicked && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-300" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form onSubmit={handleShortAnswer} className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    disabled={status !== 'active'}
                    value={shortInput}
                    onChange={(e) => setShortInput(e.target.value)}
                    placeholder="Type your answer here..."
                    className="flex-1 rounded-xl border border-amber-400/40 bg-slate-950/90 px-4 py-3.5 text-base font-semibold text-white placeholder-slate-500 outline-none focus:border-sky-400"
                  />
                  {status === 'active' && (
                    <button
                      type="submit"
                      disabled={!shortInput.trim()}
                      className="btn-gold rounded-xl px-6 py-3.5 text-sm cursor-pointer"
                    >
                      SUBMIT CLUE
                    </button>
                  )}
                </form>
              )}

              {feedback && (
                <div
                  className={`mt-6 rounded-2xl border p-4 text-sm ${
                    status === 'correct'
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                      : 'border-amber-400/45 bg-amber-500/15 text-amber-100'
                  }`}
                >
                  <div className="font-bold">{feedback}</div>
                  <p className="mt-1 text-slate-200">{q.explanation}</p>
                </div>
              )}

              {status !== 'active' && (
                <div className="mt-6 text-center">
                  <button
                    onClick={handleNext}
                    className="btn-gold inline-flex items-center gap-2 rounded-xl px-8 py-3 text-base cursor-pointer"
                  >
                    {index + 1 >= questions.length ? 'OPEN SECURITY TERMINAL' : 'NEXT CLUE'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Phase 2: Enter Final Passcode */}
        {phase === 'terminal' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="evidence-panel-cyan rounded-3xl p-7 text-center sm:p-11"
          >
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-400/15 text-amber-300 shadow-[0_0_40px_rgba(245,185,66,0.3)]">
              <FolderKey className="h-10 w-10" />
            </div>
            <div className="font-mono-code text-xs tracking-[0.28em] text-sky-300 uppercase">
              Final Decryption Lock
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-4xl">
              Enter the Classified Passcode
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Type the 10-letter secret word revealed above to unseal THE KALAM FILES.
            </p>

            <form onSubmit={handleUnlockVault} className="mx-auto mt-7 max-w-md space-y-4">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  setTerminalError('');
                }}
                placeholder="Enter 10-letter code..."
                className="w-full rounded-2xl border-2 border-amber-400/60 bg-slate-950/95 px-5 py-4 text-center font-mono-code text-2xl font-extrabold tracking-[0.28em] text-amber-300 uppercase outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-400/20"
              />
              {terminalError && (
                <div className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200">
                  {terminalError}
                </div>
              )}
              <button
                type="submit"
                className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl px-8 py-4 text-base tracking-widest cursor-pointer"
              >
                <LockOpen className="h-5 w-5" />
                UNLOCK THE KALAM FILES
              </button>
            </form>
          </motion.div>
        )}

        {/* Phase 3: CASE SOLVED Dramatic Finale */}
        {phase === 'solved' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="evidence-panel rounded-3xl p-7 text-center sm:p-11 border-emerald-400/50"
          >
            <motion.div
              initial={{ rotate: -12, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 14 }}
              className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-400/15 text-emerald-300 shadow-[0_0_60px_rgba(16,185,129,0.45)]"
            >
              <ShieldCheck className="h-12 w-12" />
            </motion.div>

            <div className="stamp-badge mb-3 border-emerald-400 px-4 py-1 text-sm font-bold text-emerald-300">
              Declassified • Complete
            </div>

            <h2 className="font-display text-3xl font-extrabold tracking-wide text-amber-300 sm:text-5xl">
              CASE SOLVED!
            </h2>
            <p className="mt-2 font-mono-code text-sm tracking-[0.2em] text-sky-300 uppercase sm:text-base">
              THE KALAM FILES HAVE BEEN RECOVERED.
            </p>

            {/* Secret word badge */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/15 px-5 py-2 font-mono-code text-sm font-extrabold tracking-[0.25em] text-amber-200">
              <Sparkles className="h-4 w-4" />
              CODE: {secretCode}
            </div>

            {/* Final inspirational quote */}
            <blockquote className="mx-auto mt-6 max-w-2xl rounded-2xl border border-amber-400/25 bg-slate-950/75 p-5 font-typewriter text-base leading-relaxed text-amber-100 sm:text-lg">
              “Great detectives notice little things. Great minds turn little things into big achievements.”
            </blockquote>

            {/* Recovered Evidence Summary */}
            <div className="mt-7 grid grid-cols-2 gap-3 text-left sm:grid-cols-3">
              {LEVEL_META.map((meta) => (
                <div
                  key={meta.id}
                  className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
                    <span>{meta.code}</span>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">{meta.evidenceName}</div>
                  <div className="font-mono-code text-[11px] text-amber-200">
                    {state.levels[meta.id]?.score ?? 0} PTS
                  </div>
                </div>
              ))}
            </div>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-slate-300">
              Through Dr. A. P. J. Abdul Kalam’s childhood in Rameswaram, we discovered how waking early,
              supporting family during wartime hardships, delivering newspapers, and staying curious turned
              everyday responsibilities into the foundation of an extraordinary life.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => navigate('certificate')}
                className="btn-gold flex items-center gap-2 rounded-xl px-7 py-3.5 text-base cursor-pointer"
              >
                <Printer className="h-5 w-5" />
                VIEW &amp; PRINT CERTIFICATE
              </button>
              <button
                onClick={() => navigate('leaderboard')}
                className="btn-cyan flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold cursor-pointer"
              >
                View Leaderboard
              </button>
              <button
                onClick={() => navigate('dashboard')}
                className="btn-ghost rounded-xl px-5 py-3.5 text-sm font-semibold cursor-pointer"
              >
                Investigation Board
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
