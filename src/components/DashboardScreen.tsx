import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookA,
  CheckCircle2,
  Clock,
  FileWarning,
  FolderKey,
  GitCompare,
  Lock,
  Printer,
  Search,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEVEL_META } from '../data/questionBank';
import { BADGE_CATALOG, getAccuracy, getRankTitle } from '../store/gameState';

const LEVEL_ICONS = {
  1: Search,
  2: BookA,
  3: GitCompare,
  4: FileWarning,
  5: Clock,
  6: FolderKey,
};

export const DashboardScreen: React.FC = () => {
  const { state, navigate } = useGame();
  const completedCount = Object.values(state.levels).filter((l) => l.completed).length;
  const progressPct = Math.round((completedCount / 6) * 100);
  const accuracy = getAccuracy(state.totalCorrect, state.totalIncorrect);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Header Welcome Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="evidence-panel rounded-3xl p-5 sm:p-7"
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code text-xs font-bold tracking-[0.2em] text-sky-300 uppercase">
                Central Investigation Board
              </span>
              {state.caseSolved && (
                <span className="stamp-badge border-emerald-400 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  Case Solved
                </span>
              )}
            </div>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-amber-300 sm:text-4xl">
              {state.player ? `WELCOME, DETECTIVE ${state.player.detectiveName.toUpperCase()}!` : 'THE KALAM FILES'}
            </h1>
            <p className="mt-1 text-sm text-slate-300 sm:text-base">
              {state.player?.mode === 'team' && state.player.teamName
                ? `Team ${state.player.teamName} • Unlock each classified file to recover the complete story.`
                : 'You have been assigned a confidential investigation. Crack all six evidence folders in order.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-amber-400/25 bg-slate-950/70 px-4 py-3 text-center">
              <div className="font-mono-code text-lg font-bold text-amber-300 sm:text-2xl">
                {state.totalScore.toLocaleString()}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Score</div>
            </div>
            <div className="rounded-2xl border border-emerald-400/25 bg-slate-950/70 px-4 py-3 text-center">
              <div className="font-mono-code text-lg font-bold text-emerald-300 sm:text-2xl">{accuracy}%</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Accuracy</div>
            </div>
            <div className="rounded-2xl border border-sky-400/25 bg-slate-950/70 px-4 py-3 text-center">
              <div className="font-mono-code text-lg font-bold text-sky-300 sm:text-2xl">{completedCount}/6</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Files Done</div>
            </div>
            <div className="rounded-2xl border border-amber-400/25 bg-slate-950/70 px-4 py-3 text-center">
              <div className="truncate font-display text-sm font-bold text-amber-200 sm:text-base">
                {getRankTitle(state)}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Current Rank</div>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-300">Overall Investigation Progress</span>
            <span className="font-mono-code text-amber-300">{progressPct}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-700/70">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-300 to-sky-400"
            />
          </div>
        </div>
      </motion.div>

      {/* Investigation Board Grid with Red Connecting Strings */}
      <div className="relative mt-8">
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
          <svg className="h-full w-full opacity-35" viewBox="0 0 1200 540" preserveAspectRatio="none">
            <path d="M 200 130 L 600 130 L 1000 130 L 1000 390 L 600 390 L 200 390" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="8 6" fill="none" />
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {LEVEL_META.map((meta, idx) => {
            const prog = state.levels[meta.id];
            const unlocked = prog?.unlocked ?? meta.id === 1;
            const completed = prog?.completed ?? false;
            const Icon = LEVEL_ICONS[meta.id as keyof typeof LEVEL_ICONS];

            return (
              <motion.button
                key={meta.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                disabled={!unlocked}
                onClick={() => navigate(meta.screen)}
                className={`group relative flex h-full flex-col rounded-3xl border p-6 text-left transition ${
                  unlocked
                    ? completed
                      ? 'border-emerald-400/50 bg-gradient-to-br from-[#0e2022]/95 to-[#08131d]/95 hover:border-emerald-300 hover:-translate-y-1 cursor-pointer shadow-[0_14px_34px_rgba(16,185,129,0.12)]'
                      : 'border-amber-400/40 bg-gradient-to-br from-[#141e35]/95 to-[#0a1120]/95 hover:border-amber-300 hover:-translate-y-1 cursor-pointer shadow-[0_14px_34px_rgba(245,185,66,0.14)]'
                    : 'border-slate-700/50 bg-[#0b101d]/75 opacity-65 cursor-not-allowed'
                }`}
              >
                {/* Folder Pushpin */}
                <div
                  className={`absolute -top-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full shadow-md ring-2 ${
                    completed
                      ? 'bg-emerald-400 ring-emerald-200/70'
                      : unlocked
                      ? 'bg-rose-500 ring-rose-300/70'
                      : 'bg-slate-600 ring-slate-400/40'
                  }`}
                />

                {/* Top row: Case code + Status */}
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-bold tracking-[0.18em] text-amber-300">
                    {meta.code}
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Solved
                    </span>
                  ) : unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                      <Sparkles className="h-3 w-3" />
                      Open File
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-400">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </div>

                {/* Icon & Title */}
                <div className="mt-4 flex items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                      completed
                        ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                        : unlocked
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-300 group-hover:scale-105 transition'
                        : 'border-slate-700 bg-slate-900 text-slate-500'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{meta.title}</h3>
                    <div className="font-mono-code text-[11px] text-sky-300/90">{meta.subtitle}</div>
                  </div>
                </div>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{meta.description}</p>

                {/* Folder Footer Stats */}
                <div className="mt-5 flex w-full items-center justify-between border-t border-slate-700/60 pt-3 text-xs">
                  <span className="font-mono-code font-bold text-amber-200">
                    {prog?.score ?? 0} PTS
                  </span>
                  <span className="truncate max-w-[60%] text-right text-slate-400">
                    {completed ? `✓ ${meta.evidenceName}` : unlocked ? `Evidence: ${meta.evidenceName}` : 'Solve previous file'}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Badges & Certificate Row */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="evidence-panel lg:col-span-2 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-amber-300">
            <Award className="h-5 w-5" />
            <h3 className="font-display text-lg font-bold">Detective Badges</h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.values(BADGE_CATALOG).map((badge) => {
              const earned = state.unlockedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-3 transition ${
                    earned
                      ? 'bg-slate-950/80 shadow-lg'
                      : 'border-slate-800 bg-slate-950/40 opacity-45 grayscale'
                  }`}
                  style={earned ? { borderColor: badge.color } : undefined}
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 shrink-0" style={{ color: earned ? badge.color : '#64748b' }} />
                    <span className="truncate text-xs font-bold text-white">{badge.title}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-400">{badge.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="evidence-panel-cyan flex flex-col justify-between rounded-3xl p-5 sm:p-6">
          <div>
            <h3 className="font-display text-lg font-bold text-sky-200">Case Actions</h3>
            <p className="mt-1 text-sm text-slate-300">
              {state.caseSolved
                ? 'Congratulations! Your Master Detective certificate is ready to print.'
                : 'Complete all six files to unlock your official Master Detective Certificate.'}
            </p>
          </div>
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              onClick={() => navigate('certificate')}
              className={`${state.caseSolved ? 'btn-gold' : 'btn-cyan'} flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold cursor-pointer`}
            >
              <Printer className="h-4 w-4" />
              {state.caseSolved ? 'View & Print Certificate' : 'Preview Certificate'}
            </button>
            <button
              onClick={() => navigate('teacher')}
              className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-semibold text-amber-200 cursor-pointer"
            >
              Open Teacher Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
