import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, CheckCircle2, Printer, Shield } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEVEL_META } from '../data/questionBank';
import { getAccuracy, getRankTitle } from '../store/gameState';

export const CertificateScreen: React.FC = () => {
  const { state, navigate } = useGame();
  const displayName = state.player
    ? state.player.mode === 'team' && state.player.teamName
      ? `${state.player.detectiveName} (${state.player.teamName})`
      : state.player.detectiveName
    : 'Junior Detective';
  const completionDate = new Date(state.caseSolvedAt ?? Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const rank = getRankTitle(state);
  const accuracy = getAccuracy(state.totalCorrect, state.totalIncorrect);
  const completedCount = Object.values(state.levels).filter((l) => l.completed).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Screen-only action bar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate(state.player ? 'dashboard' : 'menu')}
          className="btn-ghost flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Board
        </button>

        <button
          onClick={() => window.print()}
          className="btn-gold flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          Print Achievement Certificate
        </button>
      </div>

      {/* Printable Certificate */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="print-only-certificate relative overflow-hidden rounded-3xl border-[6px] border-[#d4a038] bg-[#faf4e4] p-8 text-[#1b2233] shadow-2xl sm:p-12"
      >
        {/* Decorative inner border */}
        <div className="pointer-events-none absolute inset-3 rounded-2xl border-2 border-[#b8860b]/45" />
        <div className="pointer-events-none absolute inset-5 rounded-xl border border-dashed border-[#1b2233]/20" />

        <div className="relative z-10 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#b8860b] bg-[#101828] text-[#f5b942] shadow-lg">
            <Shield className="h-8 w-8" />
          </div>

          <div className="font-mono-code text-xs font-bold tracking-[0.28em] text-[#8a6116] uppercase">
            Kerala SCERT Class 8 English • “Little Things Matter”
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[0.1em] text-[#0f172a] sm:text-5xl">
            CERTIFIED MASTER DETECTIVE
          </h1>
          <div className="mt-1 font-typewriter text-sm tracking-[0.16em] text-[#475569] uppercase">
            The Kalam Files – Crack the Code
          </div>

          <div className="mx-auto my-6 h-px w-48 bg-gradient-to-r from-transparent via-[#b8860b] to-transparent" />

          <p className="text-sm font-medium text-[#334155] sm:text-base">
            This official commendation certifies that
          </p>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#9a6700] sm:text-4xl">
            {displayName}
          </div>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#334155]">
            has successfully investigated the classified archives of young Dr. A. P. J. Abdul Kalam,
            demonstrating sharp reading comprehension, vocabulary mastery, grammatical accuracy,
            chronological reasoning, and determination.
          </p>

          {/* Metrics Strip */}
          <div className="mx-auto mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#b8860b]/35 bg-white/80 p-3">
              <div className="font-mono-code text-xl font-extrabold text-[#0f172a]">
                {state.totalScore.toLocaleString()}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">Total Score</div>
            </div>
            <div className="rounded-xl border border-[#b8860b]/35 bg-white/80 p-3">
              <div className="font-mono-code text-xl font-extrabold text-[#0f172a]">{accuracy}%</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">Accuracy</div>
            </div>
            <div className="rounded-xl border border-[#b8860b]/35 bg-white/80 p-3">
              <div className="font-display text-sm font-bold text-[#9a6700]">{rank}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">Rank Earned</div>
            </div>
            <div className="rounded-xl border border-[#b8860b]/35 bg-white/80 p-3">
              <div className="font-mono-code text-sm font-bold text-[#0f172a]">{completionDate}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">Date</div>
            </div>
          </div>

          {/* All 6 Levels Completed Badges */}
          <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-3">
            {LEVEL_META.map((meta) => {
              const done = state.levels[meta.id]?.completed;
              return (
                <div
                  key={meta.id}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                    done
                      ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900'
                      : 'border-slate-300 bg-slate-100/70 text-slate-500'
                  }`}
                >
                  <CheckCircle2 className={`h-3.5 w-3.5 ${done ? 'text-emerald-700' : 'text-slate-400'}`} />
                  <span className="truncate">{meta.title}</span>
                </div>
              );
            })}
          </div>

          <p className="mt-4 font-mono-code text-xs text-[#64748b]">
            Levels Completed: {completedCount} / 6
          </p>

          {/* Signatures & Seal */}
          <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-end justify-between gap-6 border-t border-[#b8860b]/30 pt-6 text-left">
            <div>
              <div className="h-8 w-40 border-b border-[#334155]" />
              <div className="mt-1 text-xs font-bold uppercase tracking-wider text-[#334155]">
                English Teacher / Chief Investigator
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full border-2 border-[#b8860b] bg-[#101828] px-4 py-2 text-[#f5b942]">
              <Award className="h-5 w-5" />
              <span className="font-mono-code text-xs font-bold tracking-[0.18em]">OFFICIAL SEAL</span>
            </div>
          </div>

          <p className="mt-6 font-typewriter text-xs italic text-[#475569]">
            “Great detectives notice little things. Great minds turn little things into big achievements.”
          </p>
        </div>
      </motion.div>
    </div>
  );
};
