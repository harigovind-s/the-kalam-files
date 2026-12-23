import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Flame, FolderOpen, GitCompare, XCircle } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { sound } from '../../utils/sound';
import { shuffleArray } from '../../utils/wordSearch';
import { TwinSuspectQuestion } from '../../types/game';
import { LevelCompleteBanner } from '../LevelCompleteBanner';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffleQuestionOptions(list: TwinSuspectQuestion[]): TwinSuspectQuestion[] {
  return shuffleArray(list).map((item) => {
    const correctAnswer = item.options[item.correctIndex];
    const shuffledOptions = shuffleArray(item.options);
    return {
      ...item,
      options: shuffledOptions,
      correctIndex: Math.max(0, shuffledOptions.indexOf(correctAnswer)),
    };
  });
}

export const Level3TwinSuspects: React.FC = () => {
  const { state, bank, navigate, recordEvent, completeLevel, restartLevel } = useGame();
  const levelProg = state.levels[3];

  const [synList, setSynList] = useState<TwinSuspectQuestion[]>(() =>
    shuffleQuestionOptions(bank.level3Synonyms)
  );
  const [antList, setAntList] = useState<TwinSuspectQuestion[]>(() =>
    shuffleQuestionOptions(bank.level3Antonyms)
  );

  const [folder, setFolder] = useState<'hub' | 'synonym' | 'antonym' | 'done'>('hub');
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [synDone, setSynDone] = useState<string[]>([]);
  const [antDone, setAntDone] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  const activeList = folder === 'synonym' ? synList : antList;
  const q = folder === 'synonym' || folder === 'antonym' ? activeList[idx] : null;
  const synFinished = synDone.length >= synList.length;
  const antFinished = antDone.length >= antList.length;

  const openFolder = (target: 'synonym' | 'antonym') => {
    sound.click();
    setFolder(target);
    setIdx(0);
    setSelected(null);
  };

  const handleSelect = (optIndex: number) => {
    if (!q || selected !== null) return;
    setSelected(optIndex);
    const isCorrect = optIndex === q.correctIndex;
    const nextStreak = isCorrect ? streak + 1 : 0;
    setStreak(nextStreak);

    if (isCorrect) {
      sound.correct();
      const bonus = nextStreak >= 3 ? 25 : 0;
      recordEvent({
        levelId: 3,
        questionKey: q.id,
        points: 100 + bonus,
        isCorrect: true,
        evidenceItem: `${q.type.toUpperCase()}: ${q.word}`,
      });
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 3,
        questionKey: q.id,
        points: 0,
        isCorrect: false,
      });
    }

    if (folder === 'synonym' && !synDone.includes(q.id)) {
      setSynDone((prev) => [...prev, q.id]);
    }
    if (folder === 'antonym' && !antDone.includes(q.id)) {
      setAntDone((prev) => [...prev, q.id]);
    }
  };

  const handleNext = () => {
    sound.click();
    if (idx + 1 < activeList.length) {
      setIdx((i) => i + 1);
      setSelected(null);
      return;
    }

    const bothComplete =
      (folder === 'synonym' ? true : synFinished) &&
      (folder === 'antonym' ? true : antFinished);

    if (bothComplete) {
      completeLevel(3, { bonusPoints: 150, evidenceItem: 'Twin Dossier Files' });
      setFolder('done');
    } else {
      setFolder('hub');
    }
  };

  const handleReplay = () => {
    restartLevel(3);
    setSynList(shuffleQuestionOptions(bank.level3Synonyms));
    setAntList(shuffleQuestionOptions(bank.level3Antonyms));
    setSynDone([]);
    setAntDone([]);
    setStreak(0);
    setIdx(0);
    setSelected(null);
    setFolder('hub');
  };

  if (folder === 'done') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LevelCompleteBanner
          headline="BOTH SUSPECTS IDENTIFIED!"
          subline="You cracked both Folder A (Synonyms) and Folder B (Antonyms). Case 04: Grammar Crime Scene is now unlocked!"
          evidenceName="Twin Dossiers"
          score={levelProg.score}
          correct={levelProg.correct}
          incorrect={levelProg.incorrect}
          nextLabel="Proceed to Level 04: Grammar Crime Scene"
          nextScreen="level4"
          onNavigate={navigate}
          onReplay={handleReplay}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => (folder === 'hub' ? navigate('dashboard') : setFolder('hub'))}
          className="btn-ghost flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {folder === 'hub' ? 'Board' : 'Folders'}
        </button>

        <div className="text-center">
          <div className="font-mono-code text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
            Case 03 • The Twin Suspects
          </div>
          <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
            {folder === 'hub'
              ? 'Select Investigation Folder'
              : folder === 'synonym'
              ? 'Folder A: Synonym Investigation'
              : 'Folder B: Antonym Investigation'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {streak >= 2 && (
            <div className="flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 font-mono-code text-xs font-bold text-rose-200">
              <Flame className="h-3.5 w-3.5" />
              {streak}× Streak
            </div>
          )}
        </div>
      </div>

      {folder === 'hub' ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Folder A */}
          <motion.button
            whileHover={{ y: -4 }}
            onClick={() => openFolder('synonym')}
            className={`rounded-3xl border p-7 text-left transition cursor-pointer ${
              synFinished
                ? 'border-emerald-400/60 bg-emerald-950/35'
                : 'border-amber-400/45 bg-gradient-to-br from-[#161f35] to-[#0a1020]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-xs font-bold tracking-[0.2em] text-amber-300">
                FOLDER A
              </span>
              {synFinished && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                <FolderOpen className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-white">Synonym Investigation</h2>
                <p className="text-xs text-slate-400">Find the word with the CLOSEST meaning</p>
              </div>
            </div>
            <div className="mt-5 h-2 rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-amber-400 transition-all"
                style={{ width: `${(synDone.length / synList.length) * 100}%` }}
              />
            </div>
            <div className="mt-2 font-mono-code text-xs text-amber-200">
              {synDone.length}/{synList.length} Clues Interrogated
            </div>
          </motion.button>

          {/* Folder B */}
          <motion.button
            whileHover={{ y: -4 }}
            onClick={() => openFolder('antonym')}
            className={`rounded-3xl border p-7 text-left transition cursor-pointer ${
              antFinished
                ? 'border-emerald-400/60 bg-emerald-950/35'
                : 'border-sky-400/45 bg-gradient-to-br from-[#102033] to-[#0a1020]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-xs font-bold tracking-[0.2em] text-sky-300">
                FOLDER B
              </span>
              {antFinished && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                <GitCompare className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-white">Antonym Investigation</h2>
                <p className="text-xs text-slate-400">Find the word with the OPPOSITE meaning</p>
              </div>
            </div>
            <div className="mt-5 h-2 rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-sky-400 transition-all"
                style={{ width: `${(antDone.length / antList.length) * 100}%` }}
              />
            </div>
            <div className="mt-2 font-mono-code text-xs text-sky-200">
              {antDone.length}/{antList.length} Clues Interrogated
            </div>
          </motion.button>
        </div>
      ) : (
        q && (
          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="evidence-panel rounded-3xl p-6 sm:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-3">
                <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                  {folder === 'synonym' ? 'FIND THE SYNONYM (SAME)' : 'FIND THE ANTONYM (OPPOSITE)'}
                </span>
                <span className="font-mono-code text-xs text-slate-400">
                  Clue {idx + 1} / {activeList.length} • Difficulty {'★'.repeat(q.difficulty)}
                </span>
              </div>

              <div className="mt-7 text-center">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Target Suspect Word</div>
                <div
                  className={`mt-1 font-display text-3xl font-extrabold sm:text-5xl ${
                    folder === 'synonym' ? 'text-amber-300' : 'text-sky-300'
                  }`}
                >
                  {q.word.toUpperCase()}
                </div>
                <p className="mt-3 font-typewriter text-sm text-slate-300 sm:text-base">
                  “{q.contextSentence}”
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = selected === optIdx;
                  const isRight = optIdx === q.correctIndex;
                  const reveal = selected !== null;

                  let style =
                    'border-slate-700/80 bg-slate-950/75 text-white hover:border-amber-400/60 hover:bg-slate-900 cursor-pointer';
                  if (reveal) {
                    if (isRight) {
                      style = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                    } else if (isPicked) {
                      style = 'border-rose-400 bg-rose-500/20 text-rose-100';
                    } else {
                      style = 'border-slate-800 bg-slate-950/40 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      disabled={reveal}
                      onClick={() => handleSelect(optIdx)}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-left text-base font-bold transition ${style}`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono-code text-xs font-extrabold ${
                            reveal && isRight
                              ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                              : reveal && isPicked && !isRight
                              ? 'border-rose-400 bg-rose-400/20 text-rose-200'
                              : 'border-slate-600 bg-slate-900 text-amber-300'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                        </span>
                        <span>{opt}</span>
                      </span>
                      {reveal && isRight && <CheckCircle2 className="h-5 w-5 text-emerald-300" />}
                      {reveal && isPicked && !isRight && <XCircle className="h-5 w-5 text-rose-300" />}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-6 rounded-2xl border p-4 text-sm ${
                    selected === q.correctIndex
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                      : 'border-amber-400/45 bg-amber-500/15 text-amber-100'
                  }`}
                >
                  <p className="font-bold">
                    {selected === q.correctIndex
                      ? streak >= 3
                        ? `Spot on! +125 pts (${streak}× streak bonus!)`
                        : 'Spot on! +100 pts'
                      : `Correct answer: ${q.options[q.correctIndex]}`}
                  </p>
                  <p className="mt-1 text-slate-200">{q.explanation}</p>
                </motion.div>
              )}

              {selected !== null && (
                <div className="mt-6 text-center">
                  <button
                    onClick={handleNext}
                    className="btn-gold inline-flex items-center gap-2 rounded-xl px-8 py-3 text-base cursor-pointer"
                  >
                    {idx + 1 < activeList.length ? 'Next Clue' : 'Close Folder'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )
      )}
    </div>
  );
};
