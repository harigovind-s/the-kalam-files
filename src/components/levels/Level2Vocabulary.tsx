import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Grid,
  LayoutGrid,
  Lightbulb,
  Link2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { sound } from '../../utils/sound';
import { generateWordSearch, getLineCells, shuffleArray } from '../../utils/wordSearch';
import { LevelCompleteBanner } from '../LevelCompleteBanner';
import { VocabIllustration } from '../VocabIllustration';

const MATCH_TIME = 180;

export const Level2Vocabulary: React.FC = () => {
  const { state, bank, navigate, recordEvent, completeLevel, restartLevel } = useGame();
  const pairs = bank.level2Pairs;
  const searchWords = bank.level2WordSearch;
  const levelProg = state.levels[2];

  const [phase, setPhase] = useState<'learn' | 'matching' | 'wordsearch' | 'done'>('learn');

  // Visual Word Lab state
  const [learnIndex, setLearnIndex] = useState(0);
  const [seenIds, setSeenIds] = useState<string[]>(() => (pairs[0] ? [pairs[0].id] : []));
  const [showAllCards, setShowAllCards] = useState(false);

  const speakWord = (word: string) => {
    sound.click();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.rate = 0.88;
      window.speechSynthesis.speak(utter);
    }
  };

  const goToLearnIndex = (nextIdx: number) => {
    sound.click();
    const clamped = Math.max(0, Math.min(pairs.length - 1, nextIdx));
    setLearnIndex(clamped);
    const id = pairs[clamped]?.id;
    if (id) {
      setSeenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  // Matching state
  const [shuffledMeanings, setShuffledMeanings] = useState(() => shuffleArray(pairs));
  const [shuffledWords, setShuffledWords] = useState(() => shuffleArray(pairs));
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [dragWordId, setDragWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState('Click a vocabulary word, then click its meaning — or drag the word onto the meaning.');
  const [timeLeft, setTimeLeft] = useState(MATCH_TIME);

  // Word search state
  const [wsData, setWsData] = useState(() =>
    generateWordSearch(searchWords.map((w) => w.word), 12)
  );
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selectionStart, setSelectionStart] = useState<{ r: number; c: number } | null>(null);
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ r: number; c: number } | null>(null);
  const suppressClickRef = useRef(false);
  const [wsFeedback, setWsFeedback] = useState('Click start letter & end letter (or drag straight across) to capture hidden words.');

  useEffect(() => {
    if (!state.settings.timersEnabled || phase !== 'matching') return;
    if (matchedIds.length >= pairs.length) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [state.settings.timersEnabled, phase, matchedIds.length, pairs.length]);

  const attemptMatch = (wordId: string, meaningId: string) => {
    if (matchedIds.includes(wordId) || matchedIds.includes(meaningId)) return;
    if (wordId === meaningId) {
      sound.correct();
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const comboBonus = nextCombo >= 3 ? 25 : 0;
      const pts = (hintPairId === wordId ? 50 : 100) + comboBonus;
      const wordObj = pairs.find((p) => p.id === wordId);
      recordEvent({
        levelId: 2,
        questionKey: `match-${wordId}`,
        points: pts,
        isCorrect: true,
        hintUsed: hintPairId === wordId,
        evidenceItem: wordObj?.word,
      });
      setMatchedIds((prev) => [...prev, wordId]);
      setSelectedWordId(null);
      setHintPairId(null);
      setMatchFeedback(
        comboBonus > 0
          ? `Matched “${wordObj?.word}”! +${pts} pts (${nextCombo}× combo bonus!)`
          : `Matched “${wordObj?.word}”! +${pts} pts`
      );
    } else {
      sound.incorrect();
      setCombo(0);
      setWrongFlash(meaningId);
      setMatchFeedback('Mismatch! Re-read the definition closely and try another pair.');
      window.setTimeout(() => setWrongFlash(null), 550);
    }
  };

  const handleHintMatch = () => {
    const remaining = pairs.find((p) => !matchedIds.includes(p.id));
    if (!remaining) return;
    sound.click();
    setHintPairId(remaining.id);
    setSelectedWordId(remaining.id);
    setMatchFeedback(`Hint: “${remaining.word}” → ${remaining.contextHint}`);
  };

  // Word search cells highlight helpers
  const previewCells = useMemo(() => {
    if (!selectionStart || !hoverCell) return [];
    return getLineCells(selectionStart, hoverCell) ?? [];
  }, [selectionStart, hoverCell]);

  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    wsData.placements.forEach((p) => {
      if (foundWords.includes(p.word)) {
        p.cells.forEach((cell) => set.add(`${cell.r},${cell.c}`));
      }
    });
    return set;
  }, [wsData, foundWords]);

  const checkWordSelection = (start: { r: number; c: number }, end: { r: number; c: number }) => {
    const cells = getLineCells(start, end);
    if (!cells || cells.length < 2) return;
    const str = cells.map(({ r, c }) => wsData.grid[r][c]).join('');
    const rev = str.split('').reverse().join('');
    const target = searchWords.find(
      (item) =>
        !foundWords.includes(item.word.toUpperCase()) &&
        (item.word.toUpperCase() === str || item.word.toUpperCase() === rev)
    );
    if (target) {
      const upper = target.word.toUpperCase();
      sound.correct();
      setFoundWords((prev) => [...prev, upper]);
      recordEvent({
        levelId: 2,
        questionKey: `ws-${upper}`,
        points: 75,
        isCorrect: true,
        evidenceItem: `Found ${upper}`,
      });
      setWsFeedback(`Evidence captured: ${upper}! (+75 pts)`);
    } else {
      sound.incorrect();
      setWsFeedback(`“${str}” isn’t one of the remaining evidence words. Try again!`);
    }
  };

  const handleCellClick = (r: number, c: number) => {
    if (!selectionStart) {
      setSelectionStart({ r, c });
      setHoverCell({ r, c });
    } else {
      checkWordSelection(selectionStart, { r, c });
      setSelectionStart(null);
      setHoverCell(null);
    }
  };

  const finishLevel = () => {
    completeLevel(2, { bonusPoints: 150, evidenceItem: 'Glossary Cipher Sheet' });
    setPhase('done');
  };

  const handleReplay = () => {
    restartLevel(2);
    setLearnIndex(0);
    setSeenIds(pairs[0] ? [pairs[0].id] : []);
    setShowAllCards(false);
    setShuffledMeanings(shuffleArray(pairs));
    setShuffledWords(shuffleArray(pairs));
    setMatchedIds([]);
    setSelectedWordId(null);
    setHintPairId(null);
    setCombo(0);
    setTimeLeft(MATCH_TIME);
    setWsData(generateWordSearch(searchWords.map((w) => w.word), 12));
    setFoundWords([]);
    setSelectionStart(null);
    setPhase('learn');
  };

  if (phase === 'done') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LevelCompleteBanner
          headline="VOCABULARY EVIDENCE UNLOCKED!"
          subline="You matched the chapter’s core glossary and uncovered hidden words in the cipher grid. Case 03 is now open!"
          evidenceName="Glossary Cipher"
          score={levelProg.score}
          correct={levelProg.correct}
          incorrect={levelProg.incorrect}
          nextLabel="Proceed to Level 03: The Twin Suspects"
          nextScreen="level3"
          onNavigate={navigate}
          onReplay={handleReplay}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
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
            Case 02 • Vocabulary Evidence
          </div>
          <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
            {phase === 'learn'
              ? 'Part A: Visual Word Briefing'
              : phase === 'matching'
              ? 'Part B: Evidence Matching Table'
              : 'Part C: Word Search Cipher'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'matching' && state.settings.timersEnabled && (
            <div className="flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1 font-mono-code text-sm font-bold text-sky-200">
              <Clock className="h-4 w-4" />
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </div>
          )}
          {combo >= 2 && phase === 'matching' && (
            <div className="flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 font-mono-code text-xs font-bold text-rose-200">
              <Flame className="h-3.5 w-3.5" />
              {combo}× Combo
            </div>
          )}
        </div>
      </div>

      {/* Phase Tabs */}
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setPhase('learn')}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
            phase === 'learn'
              ? 'bg-emerald-400 text-slate-950'
              : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/50'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          1. Learn Words ({showAllCards ? pairs.length : seenIds.length}/{pairs.length})
        </button>
        <button
          onClick={() => setPhase('matching')}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
            phase === 'matching'
              ? 'bg-amber-400 text-slate-950'
              : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/50'
          }`}
        >
          <Link2 className="h-3.5 w-3.5" />
          2. Matching ({matchedIds.length}/{pairs.length})
        </button>
        <button
          onClick={() => setPhase('wordsearch')}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
            phase === 'wordsearch'
              ? 'bg-sky-400 text-slate-950'
              : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400/50'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
          3. Word Search ({foundWords.length}/{searchWords.length})
        </button>
      </div>

      {phase === 'learn' ? (
        <div className="evidence-panel rounded-3xl p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/20 pb-4">
            <div>
              <div className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-[0.18em] text-emerald-300 uppercase">
                <Sparkles className="h-4 w-4" />
                Visual Meaning Guide • {pairs.length} Key Words
              </div>
              <p className="mt-1 text-sm text-slate-300">
                Study the picture, memory trick, and example for each word before matching them!
              </p>
            </div>

            <button
              onClick={() => {
                sound.click();
                setShowAllCards((v) => {
                  const next = !v;
                  if (next) setSeenIds(pairs.map((p) => p.id));
                  return next;
                });
              }}
              className="btn-ghost flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              {showAllCards ? <Eye className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
              {showAllCards ? 'One Card View' : `View All ${pairs.length}`}
            </button>
          </div>

          {showAllCards ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {pairs.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950/75"
                >
                  <div className="aspect-[16/9] w-full border-b border-slate-800 bg-slate-950 p-2">
                    <VocabIllustration visualKey={item.visualKey} word={item.word} />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-code text-[11px] font-bold text-amber-300">
                          WORD #{idx + 1}
                        </span>
                        <h3 className="font-display text-xl font-extrabold text-white">
                          {item.word}
                        </h3>
                        {item.syllables && (
                          <div className="font-mono-code text-xs text-sky-300">
                            {item.syllables} {item.pronunciation ? `• ${item.pronunciation}` : ''}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakWord(item.word)}
                        title={`Pronounce ${item.word}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-400/10 text-sky-200 hover:bg-sky-400/20 cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-amber-100">{item.meaning}</p>
                    {item.visualCue && (
                      <p className="mt-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100">
                        <strong className="text-emerald-300">Picture Cue: </strong>
                        {item.visualCue}
                      </p>
                    )}
                    {item.chapterExample && (
                      <p className="mt-2 font-typewriter text-xs text-slate-300">
                        “{item.chapterExample}”
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            pairs[learnIndex] && (
              <>
                {/* Word step selector pills */}
                <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
                  {pairs.map((p, idx) => {
                    const active = idx === learnIndex;
                    const seen = seenIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => goToLearnIndex(idx)}
                        className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-400/20 text-amber-100 shadow-[0_0_16px_rgba(245,185,66,0.2)]'
                            : seen
                            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        {seen && !active && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                        <span>
                          {idx + 1}. {p.word}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  {(() => {
                    const card = pairs[learnIndex];
                    return (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.22 }}
                        className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-700/80 bg-slate-950/75 p-5 lg:grid-cols-12 lg:p-6"
                      >
                        {/* Left: Illustrated Picture Card */}
                        <div className="lg:col-span-6 flex items-center">
                          <div className="aspect-[9/5] w-full overflow-hidden rounded-2xl border border-amber-400/25 bg-[#0b1120] p-1 shadow-lg">
                            <VocabIllustration visualKey={card.visualKey} word={card.word} />
                          </div>
                        </div>

                        {/* Right: Word breakdown */}
                        <div className="lg:col-span-6 flex flex-col justify-center">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                                Word {learnIndex + 1} of {pairs.length}
                              </span>
                              <h2 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
                                {card.word}
                              </h2>
                              {(card.syllables || card.pronunciation) && (
                                <div className="mt-1 font-mono-code text-xs text-sky-300 sm:text-sm">
                                  {card.syllables}
                                  {card.pronunciation ? ` • ${card.pronunciation}` : ''}
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => speakWord(card.word)}
                              className="flex shrink-0 items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/10 px-3.5 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-400/20 cursor-pointer"
                            >
                              <Volume2 className="h-4 w-4" />
                              Hear
                            </button>
                          </div>

                          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">
                            <div className="font-mono-code text-[11px] font-bold tracking-[0.15em] text-amber-300 uppercase">
                              Meaning
                            </div>
                            <p className="mt-1 text-base font-bold text-white sm:text-lg">
                              {card.meaning}
                            </p>
                          </div>

                          {card.visualCue && (
                            <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-100">
                              <span className="font-bold text-emerald-300">Picture Memory Trick: </span>
                              {card.visualCue}
                            </div>
                          )}

                          {card.chapterExample && (
                            <div className="mt-3 rounded-xl border border-slate-700/70 bg-slate-900/80 p-3.5">
                              <div className="font-mono-code text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                                Example from the Chapter
                              </div>
                              <p className="mt-1 font-typewriter text-sm text-slate-200">
                                “{card.chapterExample}”
                              </p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })()}
                </AnimatePresence>

                {/* Prev / Next Navigation */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={learnIndex === 0}
                    onClick={() => goToLearnIndex(learnIndex - 1)}
                    className="btn-ghost flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous Word
                  </button>

                  {learnIndex + 1 < pairs.length ? (
                    <button
                      type="button"
                      onClick={() => goToLearnIndex(learnIndex + 1)}
                      className="btn-gold flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold cursor-pointer"
                    >
                      Next Word ({learnIndex + 2}/{pairs.length})
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        sound.evidenceUnlock();
                        setPhase('matching');
                      }}
                      className="btn-gold flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-bold cursor-pointer"
                    >
                      I Know All {pairs.length}! Start Matching
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </>
            )
          )}

          {showAllCards && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  sound.evidenceUnlock();
                  setPhase('matching');
                }}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-base cursor-pointer"
              >
                Ready! Start Matching These {pairs.length} Words
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : phase === 'matching' ? (
        <div className="evidence-panel rounded-3xl p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-200">{matchFeedback}</p>
            <div className="flex gap-2">
              <button
                onClick={handleHintMatch}
                disabled={matchedIds.length >= pairs.length}
                className="btn-cyan flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                Hint
              </button>
              {matchedIds.length >= pairs.length && (
                <button
                  onClick={() => setPhase('wordsearch')}
                  className="btn-gold flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Next: Word Search
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Left Column: Vocabulary Words */}
            <div className="space-y-2.5">
              <div className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                Evidence Terms
              </div>
              {shuffledWords.map((item) => {
                const matched = matchedIds.includes(item.id);
                const selected = selectedWordId === item.id;
                const hinted = hintPairId === item.id;
                return (
                  <motion.div
                    key={item.id}
                    draggable={!matched}
                    onDragStart={() => setDragWordId(item.id)}
                    onDragEnd={() => setDragWordId(null)}
                    onClick={() => !matched && setSelectedWordId(item.id)}
                    whileHover={matched ? undefined : { x: 4 }}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-bold transition select-none sm:text-base ${
                      matched
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : selected
                        ? 'border-amber-400 bg-amber-400/20 text-amber-100 shadow-[0_0_20px_rgba(245,185,66,0.25)] cursor-pointer'
                        : hinted
                        ? 'border-sky-400 bg-sky-400/15 text-sky-100 cursor-pointer'
                        : 'border-slate-700/80 bg-slate-950/75 text-white hover:border-amber-400/60 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <span>{item.word}</span>
                    {matched && <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
                  </motion.div>
                );
              })}
            </div>

            {/* Right Column: Meanings */}
            <div className="space-y-2.5">
              <div className="font-mono-code text-xs font-bold tracking-[0.18em] text-sky-300 uppercase">
                Decoded Meanings
              </div>
              {shuffledMeanings.map((item) => {
                const matched = matchedIds.includes(item.id);
                const hinted = hintPairId === item.id;
                const isWrong = wrongFlash === item.id;
                return (
                  <div
                    key={item.id}
                    onDragOver={(e) => {
                      if (!matched) e.preventDefault();
                    }}
                    onDrop={() => {
                      if (dragWordId && !matched) {
                        attemptMatch(dragWordId, item.id);
                        setDragWordId(null);
                      }
                    }}
                    onClick={() => {
                      if (selectedWordId && !matched) {
                        attemptMatch(selectedWordId, item.id);
                      }
                    }}
                    className={`rounded-xl border px-4 py-3 text-xs leading-snug transition sm:text-sm ${
                      matched
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                        : isWrong
                        ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                        : hinted
                        ? 'border-sky-400 bg-sky-400/20 text-sky-100 cursor-pointer'
                        : selectedWordId
                        ? 'border-sky-400/40 bg-slate-900/90 text-slate-200 hover:border-amber-400 cursor-pointer'
                        : 'border-slate-700/80 bg-slate-950/75 text-slate-300'
                    }`}
                  >
                    {item.meaning}
                    {matched && (
                      <span className="ml-2 inline-block rounded bg-emerald-400/20 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-emerald-200">
                        {item.word}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {matchedIds.length >= pairs.length && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setPhase('wordsearch')}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-base cursor-pointer"
              >
                All {pairs.length} Pairs Matched! Open Word Search
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="evidence-panel-cyan rounded-3xl p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-sky-100">{wsFeedback}</p>
            <button
              onClick={finishLevel}
              className={`${foundWords.length >= searchWords.length ? 'btn-gold' : 'btn-ghost'} flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold cursor-pointer`}
            >
              {foundWords.length >= searchWords.length ? 'Complete Case 02' : 'Finish & Unlock Case 03'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 12x12 Grid */}
            <div
              className="lg:col-span-8 flex justify-center overflow-x-auto select-none"
              onMouseLeave={() => {
                isDraggingRef.current = false;
                dragStartRef.current = null;
              }}
            >
              <div
                className="grid gap-1 rounded-2xl border border-sky-400/30 bg-slate-950/90 p-2.5 sm:gap-1.5 sm:p-3"
                style={{ gridTemplateColumns: `repeat(${wsData.size}, minmax(0, 1fr))` }}
              >
                {wsData.grid.map((row, r) =>
                  row.map((letter, c) => {
                    const key = `${r},${c}`;
                    const isFound = foundCellSet.has(key);
                    const isStart = selectionStart?.r === r && selectionStart?.c === c;
                    const isPreview = previewCells.some((cell) => cell.r === r && cell.c === c);

                    return (
                      <button
                        key={key}
                        type="button"
                        onMouseDown={() => {
                          isDraggingRef.current = true;
                          dragStartRef.current = { r, c };
                          suppressClickRef.current = false;
                          if (selectionStart && (selectionStart.r !== r || selectionStart.c !== c)) {
                            // Keep existing start for click-click selection
                            setHoverCell({ r, c });
                          } else {
                            setSelectionStart({ r, c });
                            setHoverCell({ r, c });
                          }
                        }}
                        onMouseEnter={() => {
                          if (selectionStart || isDraggingRef.current) {
                            setHoverCell({ r, c });
                          }
                        }}
                        onMouseUp={() => {
                          const start = dragStartRef.current;
                          if (isDraggingRef.current && start && (start.r !== r || start.c !== c)) {
                            checkWordSelection(start, { r, c });
                            setSelectionStart(null);
                            setHoverCell(null);
                            suppressClickRef.current = true;
                          }
                          isDraggingRef.current = false;
                          dragStartRef.current = null;
                        }}
                        onClick={() => {
                          if (suppressClickRef.current) {
                            suppressClickRef.current = false;
                            return;
                          }
                          handleCellClick(r, c);
                        }}
                        className={`flex h-7 w-7 items-center justify-center rounded-md font-mono-code text-xs font-extrabold transition sm:h-9 sm:w-9 sm:text-sm cursor-pointer ${
                          isStart
                            ? 'bg-amber-400 text-slate-950 scale-105'
                            : isPreview
                            ? 'bg-sky-400/50 text-white'
                            : isFound
                            ? 'bg-emerald-500/30 text-emerald-200 ring-1 ring-emerald-400/60'
                            : 'bg-slate-900/90 text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Target Words List */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                Hidden Evidence ({foundWords.length}/{searchWords.length})
              </div>
              {searchWords.map((item) => {
                const found = foundWords.includes(item.word.toUpperCase());
                return (
                  <div
                    key={item.word}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm transition ${
                      found
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 line-through'
                        : 'border-slate-700/70 bg-slate-950/75 text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono-code font-bold">
                      <span>{item.word}</span>
                      {found && <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
                    </div>
                    <div className="text-xs text-slate-400 no-underline">{item.clue}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
