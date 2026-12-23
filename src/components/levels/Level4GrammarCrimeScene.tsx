import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, FileWarning, RotateCcw, XCircle } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { sound } from '../../utils/sound';
import { LevelCompleteBanner } from '../LevelCompleteBanner';

export const Level4GrammarCrimeScene: React.FC = () => {
  const { state, bank, navigate, recordEvent, completeLevel, restartLevel } = useGame();
  const questions = bank.level4;
  const levelProg = state.levels[4];

  const [index, setIndex] = useState(0);
  const [pickedWordIdx, setPickedWordIdx] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [arranged, setArranged] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'correct' | 'incorrect'>('active');
  const [feedback, setFeedback] = useState('');
  const [finished, setFinished] = useState(false);

  const q = questions[index];

  const resetQuestion = () => {
    setPickedWordIdx(null);
    setSelectedOption(null);
    setArranged([]);
    setStatus('active');
    setFeedback('');
  };

  const handleFindMistakeWordClick = (wordIdx: number) => {
    if (status !== 'active' || q.format !== 'find-mistake') return;
    sound.click();
    setPickedWordIdx(wordIdx);
    if (wordIdx === q.wrongWordIndex) {
      setFeedback('Good eye! You spotted the damaged word. Now choose its correct replacement below.');
    } else {
      setFeedback(`“${q.sentenceWords?.[wordIdx]}” looks fine. Look carefully at the verb or pronoun!`);
    }
  };

  const handleReplacementPick = (rep: string) => {
    if (status !== 'active' || q.format !== 'find-mistake') return;
    if (pickedWordIdx !== q.wrongWordIndex) {
      sound.incorrect();
      setFeedback('First click the incorrect word inside the highlighted sentence above!');
      return;
    }
    setSelectedOption(rep);
    if (rep === q.correctReplacement) {
      sound.correct();
      recordEvent({
        levelId: 4,
        questionKey: q.id,
        points: 100,
        isCorrect: true,
        evidenceItem: `Fixed ${q.topic}`,
      });
      setStatus('correct');
      setFeedback(`Document restored! +100 pts`);
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 4,
        questionKey: q.id,
        points: 0,
        isCorrect: false,
      });
      setStatus('incorrect');
      setFeedback(`Correct repair: “${q.correctReplacement}”.`);
    }
  };

  const handleOptionQuestion = (opt: string) => {
    if (status !== 'active') return;
    setSelectedOption(opt);
    if (opt === q.correctOption) {
      sound.correct();
      recordEvent({
        levelId: 4,
        questionKey: q.id,
        points: 100,
        isCorrect: true,
        evidenceItem: `Fixed ${q.topic}`,
      });
      setStatus('correct');
      setFeedback('Evidence line restored! +100 pts');
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 4,
        questionKey: q.id,
        points: 0,
        isCorrect: false,
      });
      setStatus('incorrect');
      setFeedback(`Correct restoration: “${q.correctOption}”.`);
    }
  };

  const handleTileAdd = (word: string, sourceIdx: number) => {
    if (status !== 'active') return;
    sound.click();
    setArranged((prev) => [...prev, `${sourceIdx}::${word}`]);
  };

  const handleTileRemove = (key: string) => {
    if (status !== 'active') return;
    sound.click();
    setArranged((prev) => prev.filter((item) => item !== key));
  };

  const handleCheckRearrange = () => {
    if (status !== 'active' || !q.correctSentence) return;
    const built = arranged.map((item) => item.split('::')[1]).join(' ');
    if (built === q.correctSentence) {
      sound.correct();
      recordEvent({
        levelId: 4,
        questionKey: q.id,
        points: 120,
        isCorrect: true,
        evidenceItem: `Reordered ${q.topic}`,
      });
      setStatus('correct');
      setFeedback('Sentence perfectly reconstructed! +120 pts');
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 4,
        questionKey: q.id,
        points: 0,
        isCorrect: false,
      });
      setStatus('incorrect');
      setFeedback(`Correct sentence: “${q.correctSentence}”`);
    }
  };

  const handleNext = () => {
    sound.click();
    if (index + 1 >= questions.length) {
      completeLevel(4, { bonusPoints: 150, evidenceItem: 'Restored Case Transcripts' });
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      resetQuestion();
    }
  };

  const handleReplay = () => {
    restartLevel(4);
    setIndex(0);
    resetQuestion();
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LevelCompleteBanner
          headline="DOCUMENTS RESTORED!"
          subline="All damaged case notes have been forensically repaired. Case 05: A Day in Kalam’s Life is now unlocked!"
          evidenceName="Case Transcripts"
          score={levelProg.score}
          correct={levelProg.correct}
          incorrect={levelProg.incorrect}
          nextLabel="Proceed to Level 05: A Day in Kalam’s Life"
          nextScreen="level5"
          onNavigate={navigate}
          onReplay={handleReplay}
        />
      </div>
    );
  }

  const formatLabel =
    q.format === 'find-mistake'
      ? 'Find the Mistake'
      : q.format === 'choose-tense'
      ? 'Choose Correct Tense'
      : q.format === 'rearrange'
      ? 'Rearrange the Words'
      : 'Repair the Blank';

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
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
            Case 04 • Grammar Crime Scene
          </div>
          <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
            Restore Damaged Documents
          </h1>
        </div>

        <div className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 font-mono-code text-sm font-bold text-amber-200">
          Doc {index + 1}/{questions.length}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-900">
        <div
          className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400 transition-all"
          style={{ width: `${((index + (status !== 'active' ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          className="classified-paper relative rounded-2xl p-6 sm:p-9"
        >
          {/* Paperclip visual & stamp */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-amber-900/25 pb-3">
            <div className="flex items-center gap-2 text-amber-950">
              <FileWarning className="h-5 w-5 text-rose-700" />
              <span className="font-typewriter text-sm font-bold tracking-wider uppercase">
                Exhibit #{String(index + 1).padStart(2, '0')} • {q.topic}
              </span>
            </div>
            <span className="stamp-badge border-rose-700/80 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
              {formatLabel}
            </span>
          </div>

          <p className="mt-2 font-mono-code text-[11px] text-amber-900/70">
            Note: Reconstructed practice case notes (not direct quotations from the textbook).
          </p>

          <h2 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">{q.prompt}</h2>

          {/* Format 1: Find the Mistake */}
          {q.format === 'find-mistake' && q.sentenceWords && (
            <div className="mt-6">
              <div className="rounded-xl border-2 border-dashed border-amber-900/35 bg-white/60 p-5">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {q.sentenceWords.map((word, wIdx) => {
                    const isPicked = pickedWordIdx === wIdx;
                    const isTarget = wIdx === q.wrongWordIndex;
                    const showError = status !== 'active' && isTarget;

                    return (
                      <button
                        key={wIdx}
                        disabled={status !== 'active'}
                        onClick={() => handleFindMistakeWordClick(wIdx)}
                        className={`rounded-lg px-3 py-1.5 font-typewriter text-lg font-bold transition sm:text-xl cursor-pointer ${
                          showError
                            ? status === 'correct'
                              ? 'bg-emerald-200 text-emerald-950 line-through decoration-emerald-700'
                              : 'bg-rose-200 text-rose-950 ring-2 ring-rose-600'
                            : isPicked && isTarget
                            ? 'bg-rose-200 text-rose-950 ring-2 ring-rose-600'
                            : isPicked
                            ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-600'
                            : 'bg-amber-100/70 text-slate-900 hover:bg-amber-200'
                        }`}
                      >
                        {status === 'correct' && isTarget ? (
                          <span>
                            <span className="mr-1 text-sm line-through text-rose-700">{word}</span>
                            <span className="text-emerald-800">{q.correctReplacement}</span>
                          </span>
                        ) : (
                          word
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {q.replacementOptions && (
                <div className="mt-5">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    Choose the correct replacement word:
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {q.replacementOptions.map((opt) => (
                      <button
                        key={opt}
                        disabled={status !== 'active'}
                        onClick={() => handleReplacementPick(opt)}
                        className={`rounded-xl border-2 px-4 py-2.5 font-mono-code text-sm font-bold transition cursor-pointer ${
                          status !== 'active' && opt === q.correctReplacement
                            ? 'border-emerald-700 bg-emerald-100 text-emerald-950'
                            : selectedOption === opt && status === 'incorrect'
                            ? 'border-rose-700 bg-rose-100 text-rose-950'
                            : 'border-amber-900/30 bg-white/80 text-slate-900 hover:border-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Format 2 & 4: Choose tense / Correct word */}
          {(q.format === 'choose-tense' || q.format === 'correct-word') && q.options && (
            <div className="mt-6">
              <div className="rounded-xl border-2 border-dashed border-amber-900/35 bg-white/65 p-5 text-center font-typewriter text-lg font-bold text-slate-900 sm:text-xl">
                {q.sentenceWithBlank?.replace(
                  '______',
                  status === 'active' ? ' [ ______ ] ' : ` [ ${q.correctOption} ] `
                )}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    disabled={status !== 'active'}
                    onClick={() => handleOptionQuestion(opt)}
                    className={`rounded-xl border-2 px-4 py-3 font-mono-code text-sm font-bold transition cursor-pointer ${
                      status !== 'active' && opt === q.correctOption
                        ? 'border-emerald-700 bg-emerald-100 text-emerald-950'
                        : selectedOption === opt && status === 'incorrect'
                        ? 'border-rose-700 bg-rose-100 text-rose-950'
                        : 'border-amber-900/30 bg-white/85 text-slate-900 hover:border-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Format 3: Rearrange Words */}
          {q.format === 'rearrange' && q.scrambledWords && (
            <div className="mt-6">
              {/* Constructed strip */}
              <div className="min-h-[68px] rounded-xl border-2 border-amber-900/40 bg-white/80 p-3 flex flex-wrap items-center gap-2">
                {arranged.length === 0 ? (
                  <span className="font-mono-code text-xs text-slate-500">
                    Click the word tiles below in the correct order to build the sentence...
                  </span>
                ) : (
                  arranged.map((item) => {
                    const label = item.split('::')[1];
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleTileRemove(item)}
                        className="rounded-lg border border-amber-700 bg-amber-200 px-3 py-1.5 font-typewriter text-sm font-bold text-slate-900 shadow-sm hover:bg-rose-200 cursor-pointer"
                      >
                        {label}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Word bank */}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {q.scrambledWords.map((word, sIdx) => {
                  const key = `${sIdx}::${word}`;
                  const used = arranged.includes(key);
                  return (
                    <button
                      key={key}
                      disabled={used || status !== 'active'}
                      onClick={() => handleTileAdd(word, sIdx)}
                      className={`rounded-lg border-2 px-3.5 py-2 font-typewriter text-sm font-bold transition ${
                        used
                          ? 'border-slate-300 bg-slate-200/60 text-slate-400 cursor-not-allowed'
                          : 'border-slate-700 bg-slate-900 text-amber-200 hover:bg-slate-800 cursor-pointer'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>

              {status === 'active' && (
                <div className="mt-5 flex justify-center gap-3">
                  <button
                    onClick={handleCheckRearrange}
                    disabled={arranged.length !== q.scrambledWords.length}
                    className="btn-gold rounded-xl px-6 py-2.5 text-sm cursor-pointer"
                  >
                    CHECK SENTENCE
                  </button>
                  <button
                    onClick={() => setArranged([])}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-500 bg-white/70 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Tiles
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Feedback + Why It Is Correct / Grammar Rule */}
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-6 rounded-xl border-2 p-4 text-sm sm:p-5 ${
                status === 'correct'
                  ? 'border-emerald-700 bg-emerald-100 text-emerald-950'
                  : status === 'incorrect'
                  ? 'border-rose-700 bg-rose-100 text-rose-950'
                  : 'border-amber-700 bg-amber-100 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-2.5 font-bold">
                {status === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                )}
                <div className="flex-1">
                  <div className="text-base">{feedback}</div>
                  {status !== 'active' && (
                    <div className="mt-3 space-y-2.5 font-normal text-slate-900">
                      <div className="rounded-lg bg-white/75 px-3.5 py-2.5 border border-slate-900/10">
                        <span className="font-bold text-slate-900">Why it is correct: </span>
                        {q.explanation}
                      </div>

                      {q.rule && (
                        <div className="rounded-lg border-2 border-amber-800/35 bg-amber-50 px-3.5 py-3 text-slate-900">
                          <div className="flex items-center gap-1.5 font-mono-code text-xs font-extrabold tracking-wider text-amber-900 uppercase">
                            <BookOpen className="h-4 w-4 text-amber-800" />
                            Grammar Rule • {q.topic}
                          </div>
                          <p className="mt-1 text-sm font-semibold text-slate-900">{q.rule}</p>
                          {q.ruleExample && (
                            <p className="mt-2 rounded-md bg-amber-200/65 px-2.5 py-1.5 font-mono-code text-xs font-bold text-amber-950">
                              Example: {q.ruleExample}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {status !== 'active' && (
            <div className="mt-6 text-center">
              <button
                onClick={handleNext}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-8 py-3 text-base cursor-pointer"
              >
                {index + 1 >= questions.length ? 'FINISH CASE 04' : 'NEXT EXHIBIT'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
