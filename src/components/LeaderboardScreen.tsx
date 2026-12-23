import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Crown, Medal, Trash2, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const LeaderboardScreen: React.FC = () => {
  const { state, navigate, resetLeaderboard } = useGame();
  const entries = state.leaderboard;

  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate(state.player ? 'dashboard' : 'menu')}
          className="btn-ghost flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {entries.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm('Reset the classroom leaderboard?')) {
                resetLeaderboard();
              }
            }}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset Leaderboard
          </button>
        )}
      </div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="evidence-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-amber-400/20 pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/45 bg-amber-400/15 text-amber-300">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-amber-200 sm:text-3xl">
              Classroom Leaderboard
            </h1>
            <p className="text-sm text-slate-400">
              Live rankings for Junior Detectives &amp; Classroom Teams
            </p>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="py-12 text-center">
            <Medal className="mx-auto mb-3 h-12 w-12 text-slate-600" />
            <p className="text-base font-semibold text-slate-300">No detectives logged yet!</p>
            <p className="mt-1 text-sm text-slate-500">
              Start an investigation and answer clues to appear on the scoreboard.
            </p>
            <button
              onClick={() => navigate('register')}
              className="btn-gold mt-5 rounded-xl px-6 py-2.5 text-sm cursor-pointer"
            >
              Start Investigation
            </button>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-700/70">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/90 font-mono-code text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Detective / Team</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3 text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {entries.map((entry, idx) => {
                  const isTop = idx === 0;
                  return (
                    <motion.tr
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className={
                        isTop
                          ? 'bg-gradient-to-r from-amber-400/20 via-amber-400/10 to-transparent'
                          : 'hover:bg-slate-900/40'
                      }
                    >
                      <td className="px-4 py-3.5 font-mono-code font-extrabold">
                        {isTop ? (
                          <span className="inline-flex items-center gap-1.5 text-amber-300">
                            <Crown className="h-4 w-4" /> #1
                          </span>
                        ) : (
                          <span className="text-slate-300">#{idx + 1}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-white">
                          {entry.name}
                          {entry.teamName && (
                            <span className="ml-2 rounded bg-sky-400/15 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
                              {entry.teamName}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          {entry.rankTitle} • {entry.completedLevels}/6 files • {entry.date}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-code text-base font-extrabold text-amber-300">
                        {entry.score.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-code font-bold text-emerald-300">
                        {entry.accuracy}%
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};
