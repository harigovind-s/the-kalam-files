import React from 'react';
import {
  Award,
  Flame,
  Home,
  LayoutGrid,
  Monitor,
  Music,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getRankTitle } from '../store/gameState';

export const TopBar: React.FC = () => {
  const { state, screen, navigate, updateSettings } = useGame();
  const completedCount = Object.values(state.levels).filter((l) => l.completed).length;

  return (
    <header className="sticky top-0 z-40 no-print border-b border-amber-400/15 bg-[#060a14]/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Left: Brand */}
        <button
          onClick={() => navigate(state.player ? 'dashboard' : 'menu')}
          className="group flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/10 text-amber-300 shadow-[0_0_16px_rgba(245,185,66,0.2)] transition group-hover:scale-105">
            <Shield className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-[0.14em] text-amber-300 sm:text-base">
              THE KALAM FILES
            </div>
            <div className="font-mono-code text-[10px] tracking-[0.2em] text-sky-300/80 uppercase">
              {state.player ? `Det. ${state.player.detectiveName}` : 'Crack the Code'}
            </div>
          </div>
        </button>

        {/* Center: Live Score & Status */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1">
            <Award className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-mono-code text-xs font-bold text-amber-200 sm:text-sm">
              {state.totalScore.toLocaleString()} PTS
            </span>
          </div>

          {state.currentStreak >= 2 && (
            <div className="hidden sm:flex items-center gap-1 rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-1 text-rose-200">
              <Flame className="h-3.5 w-3.5" />
              <span className="font-mono-code text-xs font-bold">{state.currentStreak}×</span>
            </div>
          )}

          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-200">
            <span>{completedCount}/6 Files</span>
            <span className="text-slate-500">•</span>
            <span className="text-amber-200">{getRankTitle(state)}</span>
          </div>
        </div>

        {/* Right: Quick Controls */}
        <div className="flex items-center gap-1.5">
          {screen !== 'menu' && (
            <button
              onClick={() => navigate('menu')}
              title="Main Menu"
              className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer"
            >
              <Home className="h-4 w-4" />
            </button>
          )}
          {state.player && screen !== 'dashboard' && (
            <button
              onClick={() => navigate('dashboard')}
              title="Investigation Board"
              className="btn-ghost flex items-center gap-1.5 rounded-lg px-2.5 h-8 text-xs font-semibold cursor-pointer"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">Board</span>
            </button>
          )}
          <button
            onClick={() => navigate('leaderboard')}
            title="Leaderboard"
            className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer"
          >
            <Trophy className="h-4 w-4 text-amber-300" />
          </button>
          <button
            onClick={() => updateSettings({ projectorMode: !state.settings.projectorMode })}
            title="Toggle Classroom Projector Mode"
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer ${
              state.settings.projectorMode
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-600/40 bg-slate-900/70 text-slate-300 hover:border-amber-400/40'
            }`}
          >
            <Monitor className="h-4 w-4" />
          </button>
          <button
            onClick={() => updateSettings({ musicEnabled: !state.settings.musicEnabled })}
            title={state.settings.musicEnabled ? 'Pause Ambient Music' : 'Play Ambient Music'}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer ${
              state.settings.musicEnabled
                ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                : 'border-slate-600/40 bg-slate-900/70 text-slate-400 hover:border-sky-400/40'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>
          <button
            onClick={() => updateSettings({ soundMuted: !state.settings.soundMuted })}
            title={state.settings.soundMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer"
          >
            {state.settings.soundMuted ? (
              <VolumeX className="h-4 w-4 text-rose-300" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-300" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
