import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  GraduationCap,
  LockOpen,
  Monitor,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEARNING_OBJECTIVES, LEVEL_META } from '../data/questionBank';
import { getAccuracy, getRankTitle } from '../store/gameState';
import { QuestionBank } from '../types/game';

export const TeacherModeScreen: React.FC = () => {
  const {
    state,
    bank,
    navigate,
    updateSettings,
    restartLevel,
    resetFullGame,
    unlockAllLevelsForTeacher,
    updateQuestionBank,
    resetQuestionBank,
  } = useGame();

  const [tab, setTab] = useState<'controls' | 'objectives' | 'qbank'>('controls');
  const [jsonDraft, setJsonDraft] = useState(() => JSON.stringify(bank, null, 2));
  const [bankMsg, setBankMsg] = useState('');

  const handleSaveBank = () => {
    try {
      const parsed = JSON.parse(jsonDraft) as QuestionBank;
      if (!parsed.level1 || !parsed.level5 || !parsed.level6) {
        setBankMsg('Invalid format: level1, level5, and level6 arrays are required.');
        return;
      }
      updateQuestionBank(parsed);
      setBankMsg('Question bank saved successfully! All updates apply immediately.');
    } catch {
      setBankMsg('JSON syntax error. Please check commas, quotes, and brackets.');
    }
  };

  const handleExportBank = () => {
    const blob = new Blob([JSON.stringify(bank, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the-kalam-files-question-bank.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      setJsonDraft(text);
      try {
        const parsed = JSON.parse(text) as QuestionBank;
        updateQuestionBank(parsed);
        setBankMsg(`Imported ${file.name} successfully!`);
      } catch {
        setBankMsg('Imported text has invalid JSON syntax. Review it below before saving.');
      }
    };
    reader.readAsText(file);
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      updateSettings({ projectorMode: true });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const completedCount = Object.values(state.levels).filter((l) => l.completed).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate(state.player ? 'dashboard' : 'menu')}
          className="btn-ghost flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('leaderboard')}
            className="btn-cyan flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Leaderboard
          </button>
          <button
            onClick={() => navigate('register')}
            className="btn-gold flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Start Classroom Session
          </button>
        </div>
      </div>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="evidence-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-400/20 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-400/15 text-amber-300">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-amber-200 sm:text-3xl">
                Teacher Control Center
              </h1>
              <p className="text-sm text-slate-300">
                No login required • Manage projector view, timers, teams, progress &amp; editable question bank
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {(['controls', 'objectives', 'qbank'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition cursor-pointer ${
                  tab === t
                    ? 'bg-amber-400 text-slate-950'
                    : 'border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-amber-400/40'
                }`}
              >
                {t === 'qbank' ? 'Question Bank' : t}
              </button>
            ))}
          </div>
        </div>

        {tab === 'controls' && (
          <div className="mt-6 space-y-6">
            {/* Live Classroom Settings */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <button
                onClick={() => updateSettings({ timersEnabled: !state.settings.timersEnabled })}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition cursor-pointer ${
                  state.settings.timersEnabled
                    ? 'border-emerald-400/50 bg-emerald-500/10'
                    : 'border-slate-700 bg-slate-950/60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Clock className="h-4 w-4 text-amber-300" />
                    Timers
                  </div>
                  <div className="text-xs text-slate-400">
                    {state.settings.timersEnabled ? 'Countdown active' : 'Paused (untimed)'}
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${state.settings.timersEnabled ? 'bg-emerald-400/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                  {state.settings.timersEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                onClick={() =>
                  updateSettings({
                    defaultMode: state.settings.defaultMode === 'team' ? 'individual' : 'team',
                  })
                }
                className="flex items-center justify-between rounded-2xl border border-sky-400/40 bg-sky-400/10 p-4 text-left transition cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Users className="h-4 w-4 text-sky-300" />
                    Default Play Mode
                  </div>
                  <div className="text-xs text-slate-300">Applies to new sessions</div>
                </div>
                <span className="rounded-full bg-sky-400/20 px-2.5 py-1 text-xs font-bold uppercase text-sky-200">
                  {state.settings.defaultMode}
                </span>
              </button>

              <button
                onClick={handleFullscreen}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition cursor-pointer ${
                  state.settings.projectorMode
                    ? 'border-amber-400/60 bg-amber-400/15'
                    : 'border-slate-700 bg-slate-950/60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Monitor className="h-4 w-4 text-amber-300" />
                    Projector Mode
                  </div>
                  <div className="text-xs text-slate-400">Large text &amp; fullscreen</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${state.settings.projectorMode ? 'bg-amber-400/25 text-amber-200' : 'bg-slate-800 text-slate-400'}`}>
                  {state.settings.projectorMode ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>

            {/* Active Player Summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="text-xs text-slate-400">Active Detective / Team</div>
                <div className="mt-1 truncate font-bold text-white">
                  {state.player ? state.player.detectiveName : 'Not started'}
                </div>
                <div className="text-xs text-amber-300">{getRankTitle(state)}</div>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="text-xs text-slate-400">Total Score</div>
                <div className="mt-1 font-mono-code text-xl font-bold text-amber-300">
                  {state.totalScore.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="text-xs text-slate-400">Correct / Incorrect</div>
                <div className="mt-1 font-mono-code text-lg font-bold text-white">
                  <span className="text-emerald-300">{state.totalCorrect}</span> /{' '}
                  <span className="text-rose-300">{state.totalIncorrect}</span>
                </div>
                <div className="text-xs text-slate-400">
                  Accuracy: {getAccuracy(state.totalCorrect, state.totalIncorrect)}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="text-xs text-slate-400">Completed Files</div>
                <div className="mt-1 font-mono-code text-xl font-bold text-sky-300">
                  {completedCount} / 6
                </div>
              </div>
            </div>

            {/* Per-Level Teacher Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-700/70 bg-slate-950/60">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700/70 bg-slate-900/90 font-mono-code text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Case</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Correct / Wrong</th>
                    <th className="px-4 py-3">Hints</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {LEVEL_META.map((meta) => {
                    const p = state.levels[meta.id];
                    return (
                      <tr key={meta.id} className="hover:bg-slate-900/40">
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{meta.code}: {meta.title}</div>
                        </td>
                        <td className="px-4 py-3">
                          {p.completed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Done
                            </span>
                          ) : p.unlocked ? (
                            <span className="text-xs font-semibold text-amber-300">Unlocked</span>
                          ) : (
                            <span className="text-xs text-slate-500">Locked</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono-code font-bold text-amber-200">{p.score}</td>
                        <td className="px-4 py-3 font-mono-code text-xs">
                          <span className="text-emerald-300">{p.correct}</span> /{' '}
                          <span className="text-rose-300">{p.incorrect}</span>
                        </td>
                        <td className="px-4 py-3 font-mono-code text-xs text-sky-300">{p.hintsUsed}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            onClick={() => navigate(meta.screen)}
                            className="rounded-lg border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-400/20 cursor-pointer"
                          >
                            Open
                          </button>
                          <button
                            onClick={() => restartLevel(meta.id)}
                            className="rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-amber-400/50 cursor-pointer"
                          >
                            Restart
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bulk Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={unlockAllLevelsForTeacher}
                className="btn-cyan flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer"
              >
                <LockOpen className="h-4 w-4" />
                Unlock All 6 Levels (Demo / Classroom Skip)
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Reset the current game progress? Leaderboard entries will be preserved.')) {
                    resetFullGame(true);
                  }
                }}
                className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 px-5 py-2.5 text-sm font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Reset Complete Game
              </button>
            </div>
          </div>
        )}

        {tab === 'objectives' && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2 text-sky-300">
              <BookOpen className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold">
                Kerala SCERT Class 8 English – “Little Things Matter”
              </h2>
            </div>
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-700/60 bg-slate-950/60 p-4 text-sm text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'qbank' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-amber-200">
                  Editable Question Bank (JSON)
                </h2>
                <p className="text-xs text-slate-400">
                  Modify, add, export, or import custom questions directly in the browser. Also stored in <code>src/data/questionBank.ts</code>.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleExportBank}
                  className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <label className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                  <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                </label>
                <button
                  onClick={() => {
                    resetQuestionBank();
                    setBankMsg('Question bank reset to verified defaults.');
                    window.setTimeout(() => window.location.reload(), 400);
                  }}
                  className="btn-ghost flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-amber-200 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Defaults
                </button>
                <button
                  onClick={handleSaveBank}
                  className="btn-gold flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </button>
              </div>
            </div>

            {bankMsg && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200">
                {bankMsg}
              </div>
            )}

            <textarea
              value={jsonDraft}
              onChange={(e) => setJsonDraft(e.target.value)}
              spellCheck={false}
              className="h-96 w-full rounded-2xl border border-slate-700 bg-slate-950/95 p-4 font-mono-code text-xs leading-relaxed text-sky-200 outline-none focus:border-amber-400"
            />
          </div>
        )}
      </motion.div>
    </div>
  );
};
