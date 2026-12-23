import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  XCircle,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { RoutineStep } from '../../types/game';
import { sound } from '../../utils/sound';
import { shuffleArray } from '../../utils/wordSearch';
import { LevelCompleteBanner } from '../LevelCompleteBanner';

/**
 * Dynamic Sky gradient representing Early Morning → Sunrise → Morning → Daytime → Evening
 */
function getSkyGradient(stage: number): string {
  if (stage < 0.2) return 'linear-gradient(180deg, #060b1d 0%, #111c3d 55%, #242e57 100%)';
  if (stage < 0.4) return 'linear-gradient(180deg, #101b3d 0%, #4b3158 52%, #c96a42 100%)';
  if (stage < 0.65) return 'linear-gradient(180deg, #143663 0%, #2b6cb0 55%, #f3a655 100%)';
  if (stage < 0.85) return 'linear-gradient(180deg, #0f4c81 0%, #2f80b8 58%, #90cdf4 100%)';
  return 'linear-gradient(180deg, #1a173d 0%, #6a2f52 55%, #d97736 100%)';
}

function getPeriodIcon(period: string) {
  if (period.includes('Early')) return Moon;
  if (period.includes('Daytime')) return Sun;
  if (period.includes('Evening')) return Sunset;
  return Sunrise;
}

const AnimatedDayClock: React.FC<{ hour: number; label: string }> = ({ hour, label }) => {
  const hourAngle = ((hour % 12) / 12) * 360;
  const minAngle = (hour - Math.floor(hour)) * 360;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-950/60 px-4 py-2.5 backdrop-blur-md">
      <svg viewBox="0 0 80 80" className="h-14 w-14 shrink-0">
        <circle cx="40" cy="40" r="36" fill="rgba(9,14,28,0.85)" stroke="#f5b942" strokeWidth="2.5" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="40"
            y1="8"
            x2="40"
            y2={deg % 90 === 0 ? '14' : '11'}
            stroke="#cbd5e1"
            strokeWidth={deg % 90 === 0 ? '2' : '1'}
            transform={`rotate(${deg} 40 40)`}
          />
        ))}
        {/* Symbolic hour hand */}
        <motion.line
          x1="40"
          y1="40"
          x2="40"
          y2="20"
          stroke="#f5b942"
          strokeWidth="3"
          strokeLinecap="round"
          animate={{ rotate: hourAngle }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          style={{ originX: '40px', originY: '40px' }}
        />
        {/* Symbolic minute hand */}
        <motion.line
          x1="40"
          y1="40"
          x2="40"
          y2="14"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinecap="round"
          animate={{ rotate: minAngle }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          style={{ originX: '40px', originY: '40px' }}
        />
        <circle cx="40" cy="40" r="3.5" fill="#f5b942" />
      </svg>
      <div>
        <div className="font-mono-code text-[10px] font-bold tracking-[0.2em] text-amber-300 uppercase">
          Daylight Arc
        </div>
        <div className="font-display text-sm font-bold text-white">{label}</div>
        <div className="text-[11px] text-slate-300">Symbolic progress</div>
      </div>
    </div>
  );
};

export const Level5DailyRoutine: React.FC = () => {
  const { state, bank, navigate, recordEvent, completeLevel, restartLevel } = useGame();
  const orderedSteps = useMemo(
    () => [...bank.level5].sort((a, b) => a.order - b.order),
    [bank.level5]
  );
  const levelProg = state.levels[5];

  const [pool, setPool] = useState<RoutineStep[]>(() => shuffleArray(orderedSteps));
  const [slots, setSlots] = useState<Array<RoutineStep | null>>(() =>
    Array(orderedSteps.length).fill(null)
  );
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [dragStepId, setDragStepId] = useState<string | null>(null);
  const [checkedResults, setCheckedResults] = useState<boolean[] | null>(null);
  const [submitCount, setSubmitCount] = useState(0);
  const [hintsUsedLocal, setHintsUsedLocal] = useState(0);
  const [statusMsg, setStatusMsg] = useState(
    'Drag activities onto the timeline slots — or tap an activity, then tap its slot number.'
  );
  const [phase, setPhase] = useState<'play' | 'review' | 'done'>('play');
  const [firstAttemptAce, setFirstAttemptAce] = useState(false);

  const filledCount = slots.filter(Boolean).length;
  const highestFilledStage = useMemo(() => {
    const filled = slots.filter(Boolean) as RoutineStep[];
    if (filled.length === 0) return 0;
    return filled[filled.length - 1].skyStage;
  }, [slots]);

  const activeClockStep = useMemo(() => {
    const filled = slots.filter(Boolean) as RoutineStep[];
    if (filled.length === 0) return orderedSteps[0];
    return filled[filled.length - 1];
  }, [slots, orderedSteps]);

  const placeStepInSlot = (stepId: string, slotIndex: number) => {
    sound.click();
    setCheckedResults(null);
    const step = orderedSteps.find((s) => s.id === stepId);
    if (!step) return;

    const existingOccupant = slots[slotIndex];
    const prevSlotIdx = slots.findIndex((s) => s?.id === stepId);

    const nextSlots = [...slots];
    if (prevSlotIdx !== -1) {
      // Swap between two slots
      nextSlots[prevSlotIdx] = existingOccupant;
    } else if (existingOccupant) {
      // Return replaced item back to pool
      setPool((prevPool) => [...prevPool.filter((p) => p.id !== stepId), existingOccupant]);
    } else {
      setPool((prevPool) => prevPool.filter((p) => p.id !== stepId));
    }
    nextSlots[slotIndex] = step;
    setSlots(nextSlots);

    setSelectedStepId(null);
    setDragStepId(null);
  };

  const removeFromSlot = (slotIndex: number) => {
    const item = slots[slotIndex];
    if (!item) return;
    sound.click();
    setCheckedResults(null);
    setSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setPool((prev) => [...prev, item]);
  };

  const handleHint = () => {
    // Find first empty or incorrect slot and place its true step
    const targetIdx = orderedSteps.findIndex((trueStep, idx) => slots[idx]?.id !== trueStep.id);
    if (targetIdx === -1) return;
    const trueStep = orderedSteps[targetIdx];
    sound.evidenceUnlock();
    placeStepInSlot(trueStep.id, targetIdx);
    setHintsUsedLocal((h) => h + 1);
    setStatusMsg(`Hint placed Slot #${targetIdx + 1}: “${trueStep.title}” (${trueStep.periodLabel}).`);
  };

  const handleSubmit = () => {
    if (filledCount < orderedSteps.length) {
      sound.incorrect();
      setStatusMsg(`Place all ${orderedSteps.length} activities on the timeline before submitting!`);
      return;
    }

    const attemptNo = submitCount + 1;
    setSubmitCount(attemptNo);

    const results = slots.map((item, i) => item?.id === orderedSteps[i].id);
    setCheckedResults(results);
    const correctCount = results.filter(Boolean).length;

    // Award 100 pts once per correctly placed position
    results.forEach((isRight, i) => {
      if (isRight) {
        recordEvent({
          levelId: 5,
          questionKey: `slot-${orderedSteps[i].id}`,
          points: 100,
          isCorrect: true,
          evidenceItem: orderedSteps[i].title,
        });
      }
    });

    if (correctCount === orderedSteps.length) {
      const ace = attemptNo === 1 && hintsUsedLocal === 0;
      setFirstAttemptAce(ace);
      completeLevel(5, {
        bonusPoints: 300,
        evidenceItem: 'Reconstructed Day Schedule',
        firstAttemptPerfect: ace,
      });
      setStatusMsg(
        ace
          ? 'FLAWLESS! First-attempt completion earned the GOLDEN DETECTIVE BADGE (+300 bonus)!'
          : 'TIMELINE RESTORED! All 10 activities placed in perfect order (+300 bonus)!'
      );
      setPhase('review');
    } else {
      sound.incorrect();
      recordEvent({
        levelId: 5,
        questionKey: `timeline-retry-${attemptNo}`,
        points: 0,
        isCorrect: false,
      });
      setStatusMsg(
        `${correctCount}/${orderedSteps.length} positions are right (green). Rearrange the red cards and submit again!`
      );
    }
  };

  const handleReplay = () => {
    restartLevel(5);
    setPool(shuffleArray(orderedSteps));
    setSlots(Array(orderedSteps.length).fill(null));
    setSelectedStepId(null);
    setCheckedResults(null);
    setSubmitCount(0);
    setHintsUsedLocal(0);
    setFirstAttemptAce(false);
    setStatusMsg('Timeline reshuffled! Reconstruct young Kalam’s day from Early Morning to Evening.');
    setPhase('play');
  };

  if (phase === 'done') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LevelCompleteBanner
          headline="TIMELINE RESTORED!"
          subline="YOU HAVE SUCCESSFULLY RECONSTRUCTED KALAM’S DAY! Case 06: The Final Secret is now unlocked."
          evidenceName="Daily Schedule"
          score={levelProg.score}
          correct={levelProg.correct}
          incorrect={levelProg.incorrect}
          nextLabel="Proceed to Level 06: The Final Secret"
          nextScreen="level6"
          onNavigate={navigate}
          onReplay={handleReplay}
          badgeNote={firstAttemptAce ? 'Golden Detective & Chronology Ace Badge Earned!' : undefined}
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-[calc(100vh-58px)] transition-all duration-1000"
      style={{
        background: getSkyGradient(phase === 'review' ? 0.55 : highestFilledStage),
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Strip */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2 rounded-lg border border-white/25 bg-slate-950/60 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-slate-900 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Board
          </button>

          <div className="text-center drop-shadow-md">
            <div className="font-mono-code text-xs font-bold tracking-[0.22em] text-amber-200 uppercase">
              Case 05 • Daily Routine Timeline
            </div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              A DAY IN KALAM’S LIFE
            </h1>
            <p className="font-typewriter text-sm text-amber-100/90">“Can you reconstruct his day?”</p>
          </div>

          <AnimatedDayClock
            hour={phase === 'review' ? 12 : activeClockStep.clockHour}
            label={phase === 'review' ? 'Full Day Restored' : activeClockStep.periodLabel}
          />
        </div>

        {/* Instruction Strip */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/20 bg-slate-950/65 px-5 py-3 backdrop-blur-md">
          <p className="text-sm font-medium text-slate-100">{statusMsg}</p>
          {phase === 'play' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleHint}
                className="btn-cyan flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
                Hint
              </button>
              <button
                onClick={() => {
                  setPool(shuffleArray(orderedSteps));
                  setSlots(Array(orderedSteps.length).fill(null));
                  setCheckedResults(null);
                  setSelectedStepId(null);
                }}
                className="btn-ghost flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                onClick={handleSubmit}
                className="btn-gold rounded-xl px-5 py-2 text-xs font-bold tracking-wide cursor-pointer"
              >
                SUBMIT TIMELINE ({filledCount}/{orderedSteps.length})
              </button>
            </div>
          )}
          {phase === 'review' && (
            <button
              onClick={() => setPhase('done')}
              className="btn-gold flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm cursor-pointer"
            >
              Continue to Victory
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {phase === 'review' ? (
          /* Full Restored Schedule Explanation */
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {orderedSteps.map((step, i) => {
              const PeriodIcon = getPeriodIcon(step.periodLabel);
              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl border border-emerald-400/50 bg-slate-950/75 p-4 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-0.5 font-mono-code text-xs font-bold text-emerald-300">
                      #{i + 1} • {step.periodLabel}
                    </span>
                    <PeriodIcon className="h-4 w-4 text-amber-300" />
                  </div>
                  <h3 className="mt-2 font-bold text-white">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{step.chapterLink}</p>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* Interactive Drag-and-Drop / Tap Timeline */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Shuffled Evidence Activity Pool */}
            <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-slate-950/70 p-4 backdrop-blur-md sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                  Shuffled Activities ({pool.length})
                </span>
                <Sparkles className="h-4 w-4 text-sky-300" />
              </div>

              <div className="space-y-2.5">
                {pool.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-emerald-400/40 bg-emerald-500/10 p-6 text-center text-sm text-emerald-200">
                    All activities placed! Review the order on the right and click <strong>SUBMIT TIMELINE</strong>.
                  </div>
                ) : (
                  pool.map((step) => {
                    const selected = selectedStepId === step.id;
                    return (
                      <motion.div
                        key={step.id}
                        layout
                        draggable
                        onDragStart={() => setDragStepId(step.id)}
                        onDragEnd={() => setDragStepId(null)}
                        onClick={() => {
                          sound.click();
                          setSelectedStepId(selected ? null : step.id);
                        }}
                        className={`rounded-xl border p-3.5 text-sm transition select-none ${
                          selected
                            ? 'border-amber-400 bg-amber-400/20 text-white shadow-[0_0_20px_rgba(245,185,66,0.3)] cursor-pointer'
                            : 'border-slate-600/70 bg-slate-900/90 text-slate-100 hover:border-amber-300/70 cursor-grab active:cursor-grabbing'
                        }`}
                      >
                        <div className="font-bold">{step.title}</div>
                        <div className="mt-0.5 text-xs text-slate-300">{step.description}</div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Empty / Filled Chronological Timeline Slots */}
            <div className="lg:col-span-7 rounded-3xl border border-white/15 bg-slate-950/70 p-4 backdrop-blur-md sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-sky-300 uppercase">
                  Chronological Timeline (Early Morning → Evening)
                </span>
              </div>

              <div className="space-y-2.5">
                {slots.map((occupant, slotIdx) => {
                  const res = checkedResults ? checkedResults[slotIdx] : null;
                  const targetPeriod = orderedSteps[slotIdx]?.periodLabel ?? '';
                  const PeriodIcon = getPeriodIcon(targetPeriod);

                  return (
                    <div
                      key={slotIdx}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragStepId) placeStepInSlot(dragStepId, slotIdx);
                      }}
                      onClick={() => {
                        if (selectedStepId) {
                          placeStepInSlot(selectedStepId, slotIdx);
                        } else if (occupant) {
                          removeFromSlot(slotIdx);
                        }
                      }}
                      className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 transition ${
                        res === true
                          ? 'border-emerald-400 bg-emerald-500/20'
                          : res === false
                          ? 'border-rose-400 bg-rose-500/20'
                          : occupant
                          ? 'border-amber-400/50 bg-slate-900/95 hover:border-amber-300 cursor-pointer'
                          : selectedStepId
                          ? 'border-dashed border-sky-400 bg-sky-400/10 hover:bg-sky-400/20 cursor-pointer'
                          : 'border-dashed border-slate-600/70 bg-slate-950/50'
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/20 font-mono-code text-sm font-extrabold text-amber-300">
                        {slotIdx + 1}
                      </div>

                      {occupant ? (
                        <div
                          draggable
                          onDragStart={(e) => {
                            e.stopPropagation();
                            setDragStepId(occupant.id);
                          }}
                          className="min-w-0 flex-1"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-white text-sm">{occupant.title}</span>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                              {occupant.periodLabel}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-300">
                            {res === false ? 'Wrong position — click to return or drag another card here' : 'Click to remove • Drag to swap'}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-1 items-center justify-between text-xs text-slate-400">
                          <span>
                            {selectedStepId
                              ? 'Click here to place selected activity'
                              : `Drop activity #${slotIdx + 1} here`}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                            <PeriodIcon className="h-3 w-3 text-amber-300" />
                            {targetPeriod}
                          </span>
                        </div>
                      )}

                      {res === true && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />}
                      {res === false && <XCircle className="h-5 w-5 shrink-0 text-rose-300" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
