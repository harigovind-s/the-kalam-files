import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  FolderLock,
  GraduationCap,
  HelpCircle,
  Play,
  Search,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useGame } from '../context/GameContext';

const TAGLINE = 'Every clue tells a story. Every word brings you closer to the truth.';

export const MainMenu: React.FC = () => {
  const { state, navigate } = useGame();
  const [typed, setTyped] = useState('');

  useEffect(() => {
    let idx = 0;
    const timer = window.setInterval(() => {
      idx++;
      setTyped(TAGLINE.slice(0, idx));
      if (idx >= TAGLINE.length) {
        window.clearInterval(timer);
      }
    }, 32);
    return () => window.clearInterval(timer);
  }, []);

  const hasSavedGame = Boolean(state.player);

  return (
    <div className="relative min-h-[calc(100vh-58px)] overflow-hidden noir-grid">
      {/* Cinematic Detective Desk Background Artwork */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-90" aria-hidden="true">
        {/* Ambient spotlight */}
        <div className="absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-amber-400/10 blur-[100px]" />
        <div className="absolute -right-24 bottom-0 h-[460px] w-[460px] rounded-full bg-sky-400/10 blur-[110px]" />

        {/* Subtle SVG red connecting strings across the board */}
        <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
          <defs>
            <filter id="redGlow">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d="M 110 150 Q 260 220 340 120" stroke="#ef4444" strokeWidth="1.8" fill="none" strokeDasharray="4 3" filter="url(#redGlow)" />
          <path d="M 110 150 Q 170 360 150 510" stroke="#ef4444" strokeWidth="1.6" fill="none" filter="url(#redGlow)" />
          <path d="M 1050 140 Q 940 280 1070 430" stroke="#ef4444" strokeWidth="1.8" fill="none" filter="url(#redGlow)" />
          <path d="M 1070 430 Q 920 560 760 610" stroke="#f5b942" strokeWidth="1.2" fill="none" strokeDasharray="6 6" opacity="0.55" />
          <circle cx="110" cy="150" r="6" fill="#ef4444" />
          <circle cx="340" cy="120" r="5" fill="#f5b942" />
          <circle cx="150" cy="510" r="6" fill="#ef4444" />
          <circle cx="1050" cy="140" r="6" fill="#ef4444" />
          <circle cx="1070" cy="430" r="6" fill="#38bdf8" />
        </svg>

        {/* Left Polaroid: Rameswaram Coast & Train */}
        <motion.div
          initial={{ opacity: 0, rotate: -10, y: 20 }}
          animate={{ opacity: 1, rotate: -7, y: 0 }}
          transition={{ duration: 0.9 }}
          className="hidden lg:block absolute left-8 top-14 w-48 rounded-sm bg-[#efe4c6] p-2.5 pb-6 shadow-2xl border border-amber-900/30"
        >
          <div className="absolute -top-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-rose-600 shadow-md ring-2 ring-rose-300/60" />
          <div className="relative h-28 w-full overflow-hidden bg-gradient-to-b from-[#162742] via-[#2b4d6e] to-[#d9913b]">
            <svg viewBox="0 0 180 110" className="h-full w-full">
              <circle cx="132" cy="52" r="14" fill="#ffd166" opacity="0.9" />
              <rect x="0" y="72" width="180" height="38" fill="#0d1e33" />
              <path d="M 0 72 Q 45 69 90 72 T 180 72" stroke="#ffd166" strokeWidth="1" fill="none" opacity="0.5" />
              {/* Bridge silhouette (Pamban) */}
              <rect x="0" y="64" width="180" height="3" fill="#070c14" />
              <path d="M 10 72 L 10 64 M 35 72 L 35 64 M 60 72 L 60 64 M 85 72 L 85 52 L 100 52 L 100 72 M 125 72 L 125 64 M 150 72 L 150 64 M 170 72 L 170 64" stroke="#070c14" strokeWidth="2.5" />
            </svg>
          </div>
          <div className="mt-2 font-typewriter text-[10px] font-bold tracking-wider text-slate-800 text-center">
            EVIDENCE A • RAMESWARAM
          </div>
        </motion.div>

        {/* Left Bottom Newspaper Cutting */}
        <motion.div
          initial={{ opacity: 0, rotate: 5, y: 20 }}
          animate={{ opacity: 1, rotate: 6, y: 0 }}
          transition={{ duration: 1, delay: 0.15 }}
          className="hidden lg:block absolute left-14 bottom-16 w-52 rounded-sm bg-[#e5d8b8] p-3 shadow-2xl border border-stone-700/30"
        >
          <div className="absolute -top-2 left-6 h-3.5 w-3.5 rounded-full bg-amber-500 shadow ring-2 ring-amber-200/70" />
          <div className="border-b-2 border-stone-800 pb-1 font-display text-[11px] font-bold tracking-widest text-stone-900">
            DAILY DISPATCH
          </div>
          <div className="mt-1.5 font-typewriter text-[9px] leading-relaxed text-stone-800">
            MORNING BUNDLES ARRIVE AT STATION. LITTLE HANDS CARRY BIG HEADLINES ACROSS TOWN.
          </div>
          <div className="mt-2 h-1.5 w-full bg-stone-800/15" />
          <div className="mt-1 h-1.5 w-4/5 bg-stone-800/15" />
        </motion.div>

        {/* Right Top Classified Folder */}
        <motion.div
          initial={{ opacity: 0, rotate: 9, y: -15 }}
          animate={{ opacity: 1, rotate: 7, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="hidden lg:block absolute right-10 top-16 w-52 rounded-md border border-amber-500/30 bg-[#2a2117]/90 p-3 shadow-2xl"
        >
          <div className="flex items-center justify-between text-amber-300/90">
            <FolderLock className="h-5 w-5" />
            <span className="font-mono-code text-[9px] tracking-[0.2em]">CASE #1931</span>
          </div>
          <div className="mt-2 border border-rose-500/70 px-1.5 py-0.5 font-typewriter text-[10px] font-bold tracking-widest text-rose-400 text-center -rotate-3">
            TOP SECRET
          </div>
          <div className="mt-2 font-typewriter text-[10px] text-amber-100/80">
            SUBJECT: YOUNG KALAM
            <br />
            STATUS: ENCRYPTED
          </div>
        </motion.div>

        {/* Right Bottom Magnifying Glass Illustration */}
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [-12, -9, -12] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:flex absolute right-16 bottom-16 h-32 w-32 items-center justify-center rounded-full border-4 border-amber-400/45 bg-sky-400/5 shadow-[0_0_40px_rgba(56,189,248,0.12)]"
        >
          <Search className="h-14 w-14 text-amber-300/45" />
          <div className="absolute -bottom-10 -right-8 h-16 w-4 -rotate-45 rounded-full bg-gradient-to-b from-amber-500/60 to-amber-900/80" />
        </motion.div>
      </div>

      {/* Main Centered Hero */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-58px)] max-w-4xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-amber-200 uppercase"
        >
          <Shield className="h-3.5 w-3.5 text-amber-300" />
          Kerala SCERT Class 8 English • “Little Things Matter”
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <h1 className="font-display text-4xl font-extrabold tracking-[0.12em] text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 drop-shadow-[0_6px_28px_rgba(245,185,66,0.28)] sm:text-6xl md:text-7xl">
            THE KALAM FILES
          </h1>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-sky-400 sm:w-16" />
            <span className="font-mono-code text-sm font-bold tracking-[0.38em] text-sky-300 sm:text-lg">
              CRACK THE CODE
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-sky-400 sm:w-16" />
          </div>
        </motion.div>

        {/* Typing Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-6 min-h-[3.2rem] max-w-2xl font-typewriter text-base text-slate-200/95 sm:text-lg md:text-xl"
        >
          “{typed}
          <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-amber-300 align-middle" />”
        </motion.p>

        {/* Case Briefing Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="evidence-panel mt-5 max-w-2xl rounded-2xl px-5 py-4 text-sm text-slate-300 sm:text-base"
        >
          <span className="font-mono-code font-bold text-amber-300">BRIEFING: </span>
          A classified dossier on young <span className="font-semibold text-white">Dr. A. P. J. Abdul Kalam</span> has surfaced.
          Hidden words, scattered vocabulary, damaged reports, and a shuffled daily routine stand between you and the final secret.
        </motion.div>

        {/* 4 Main Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3.5 sm:grid-cols-2"
        >
          <button
            onClick={() => navigate(hasSavedGame ? 'dashboard' : 'register')}
            className="btn-gold col-span-1 sm:col-span-2 flex items-center justify-center gap-3 rounded-2xl px-8 py-4 text-base tracking-wider sm:text-lg cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current" />
            {hasSavedGame ? 'CONTINUE INVESTIGATION' : 'START INVESTIGATION'}
            <Sparkles className="h-4 w-4" />
          </button>

          {hasSavedGame && (
            <button
              onClick={() => navigate('register')}
              className="btn-ghost col-span-1 sm:col-span-2 flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-amber-200 cursor-pointer"
            >
              <Compass className="h-4 w-4" />
              Register New Detective / Team
            </button>
          )}

          <button
            onClick={() => navigate('how-to-play')}
            className="btn-cyan flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-bold tracking-wide cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            HOW TO PLAY
          </button>

          <button
            onClick={() => navigate('objectives')}
            className="btn-cyan flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-bold tracking-wide cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            LEARNING OBJECTIVES
          </button>

          <button
            onClick={() => navigate('teacher')}
            className="btn-ghost col-span-1 sm:col-span-2 flex items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-bold tracking-wide text-amber-200 border-amber-400/30 cursor-pointer"
          >
            <GraduationCap className="h-4 w-4 text-amber-300" />
            TEACHER MODE
          </button>
        </motion.div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
          <span>6 Interactive Evidence Files</span>
          <span>•</span>
          <span>Individual &amp; Classroom Team Mode</span>
          <span>•</span>
          <span>Progress Saved Locally</span>
        </div>
      </div>
    </div>
  );
};
