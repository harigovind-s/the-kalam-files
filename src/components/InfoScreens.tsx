import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileSearch,
  HelpCircle,
  LockOpen,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEARNING_OBJECTIVES } from '../data/questionBank';

export const HowToPlayScreen: React.FC = () => {
  const { navigate } = useGame();
  const steps = [
    {
      icon: FileSearch,
      title: '1. Investigate 6 Evidence Files',
      desc: 'Start with Case 01 (Word Detective) and unlock each next file progressively until you reach the Final Secret vault.',
    },
    {
      icon: Clock,
      title: '2. Beat the Clock & Use Smart Hints',
      desc: 'Timed clues reward quick, accurate thinking. Hints help when you are stuck (for slightly fewer points). Teachers can toggle timers anytime.',
    },
    {
      icon: LockOpen,
      title: '3. Keyboard, Mouse & Touchscreen Ready',
      desc: 'Type directly into hidden-word boxes, drag-and-drop OR tap-to-match vocabulary cards, repair damaged reports, and build Kalam’s daily routine.',
    },
    {
      icon: Trophy,
      title: '4. Earn Badges & Crack the Vault',
      desc: 'Collect Bronze, Silver, Gold, and Master Detective badges, climb the classroom leaderboard, and print your achievement certificate!',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <button
        onClick={() => navigate('menu')}
        className="btn-ghost mb-5 flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Main Menu
      </button>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="evidence-panel rounded-3xl p-6 sm:p-9">
        <div className="flex items-center gap-3 border-b border-amber-400/20 pb-4">
          <HelpCircle className="h-7 w-7 text-amber-300" />
          <div>
            <h2 className="font-display text-2xl font-bold text-amber-200 sm:text-3xl">How to Play</h2>
            <p className="text-sm text-slate-400">Field manual for Junior Detectives &amp; Classroom Teams</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {steps.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-white">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-sky-400/30 bg-sky-400/10 p-5 text-sm text-sky-100">
          <div className="flex items-center gap-2 font-bold text-sky-300">
            <Sparkles className="h-4 w-4" />
            Classroom Scoring Rules (Level 01 Example)
          </div>
          <p className="mt-1 text-slate-200">
            First attempt: <strong>100 pts</strong> • Second attempt: <strong>50 pts</strong> • Using a hint: <strong>25 pts</strong> • Skipped: <strong>0 pts</strong>. Each clue awards points only once!
          </p>
        </div>

        <div className="mt-7 text-center">
          <button onClick={() => navigate('register')} className="btn-gold rounded-xl px-7 py-3 text-sm cursor-pointer">
            Begin Investigation
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export const LearningObjectivesScreen: React.FC = () => {
  const { navigate } = useGame();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <button
        onClick={() => navigate('menu')}
        className="btn-ghost mb-5 flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Main Menu
      </button>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="evidence-panel-cyan rounded-3xl p-6 sm:p-9">
        <div className="flex items-center gap-3 border-b border-sky-400/20 pb-4">
          <BookOpen className="h-7 w-7 text-sky-300" />
          <div>
            <h2 className="font-display text-2xl font-bold text-sky-200 sm:text-3xl">Learning Objectives</h2>
            <p className="text-sm text-slate-300">
              Kerala SCERT Class 8 English Reader • Unit 1 (Bonds of Life) • Chapter 3: “Little Things Matter”
            </p>
          </div>
        </div>

        <ul className="mt-6 space-y-3">
          {LEARNING_OBJECTIVES.map((obj, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-slate-700/60 bg-slate-950/60 p-4 text-sm text-slate-200 sm:text-base"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <span>{obj}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-100 sm:text-sm">
          <strong>Curriculum Accuracy Note:</strong> All questions are aligned with Dr. A. P. J. Abdul Kalam’s
          autobiographical excerpt “Little Things Matter” (adapted from <em>My Journey: Transforming Dreams into Actions</em>).
          Grammar sentences in Case 04 are clearly marked as reconstructed practice notes rather than direct textbook quotations.
          Teachers may customise any question inside <strong>Teacher Mode</strong>.
        </div>
      </motion.div>
    </div>
  );
};
