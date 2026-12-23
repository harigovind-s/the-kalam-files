import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, LayoutGrid, RotateCcw, Sparkles } from 'lucide-react';
import { ScreenId } from '../types/game';

interface LevelCompleteBannerProps {
  headline: string;
  subline: string;
  evidenceName: string;
  score: number;
  correct: number;
  incorrect: number;
  nextLabel: string;
  nextScreen: ScreenId;
  onNavigate: (s: ScreenId) => void;
  onReplay: () => void;
  badgeNote?: string;
}

export const LevelCompleteBanner: React.FC<LevelCompleteBannerProps> = ({
  headline,
  subline,
  evidenceName,
  score,
  correct,
  incorrect,
  nextLabel,
  nextScreen,
  onNavigate,
  onReplay,
  badgeNote,
}) => {
  const accuracy = correct + incorrect > 0 ? Math.round((correct / (correct + incorrect)) * 100) : 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="evidence-panel mx-auto max-w-2xl rounded-3xl p-7 text-center sm:p-10"
    >
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-emerald-400/70 bg-emerald-400/15 text-emerald-300 shadow-[0_0_40px_rgba(16,185,129,0.3)]">
        <CheckCircle2 className="h-10 w-10" />
      </div>

      <div className="stamp-badge mb-3 border-emerald-400/80 px-3 py-1 text-xs font-bold text-emerald-300">
        Evidence Verified
      </div>

      <h2 className="font-display text-2xl font-extrabold tracking-wide text-amber-300 sm:text-4xl">
        {headline}
      </h2>
      <p className="mt-2 text-base text-slate-300">{subline}</p>

      {badgeNote && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/15 px-4 py-1.5 text-sm font-bold text-amber-200">
          <Sparkles className="h-4 w-4" />
          {badgeNote}
        </div>
      )}

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-amber-400/20 bg-slate-950/60 p-3">
          <div className="font-mono-code text-xl font-bold text-amber-300 sm:text-2xl">{score}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Level Points</div>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-slate-950/60 p-3">
          <div className="font-mono-code text-xl font-bold text-emerald-300 sm:text-2xl">{accuracy}%</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Accuracy</div>
        </div>
        <div className="rounded-xl border border-sky-400/20 bg-slate-950/60 p-3">
          <div className="truncate font-mono-code text-sm font-bold text-sky-300 sm:text-base">{evidenceName}</div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Evidence Added</div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => onNavigate(nextScreen)}
          className="btn-gold flex items-center gap-2 rounded-xl px-6 py-3 text-sm sm:text-base cursor-pointer"
        >
          {nextLabel}
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => onNavigate('dashboard')}
          className="btn-cyan flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold cursor-pointer"
        >
          <LayoutGrid className="h-4 w-4" />
          Investigation Board
        </button>
        <button
          onClick={onReplay}
          className="btn-ghost flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Replay Level
        </button>
      </div>
    </motion.div>
  );
};
