import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Fingerprint, ShieldCheck, User, Users } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { PlayMode } from '../types/game';

export const RegistrationScreen: React.FC = () => {
  const { state, registerPlayer, navigate } = useGame();
  const [mode, setMode] = useState<PlayMode>(state.settings.defaultMode);
  const [name, setName] = useState(state.player?.detectiveName ?? '');
  const [teamName, setTeamName] = useState(state.player?.teamName ?? '');
  const [welcomed, setWelcomed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setWelcomed(true);
    window.setTimeout(() => {
      registerPlayer(name, teamName, mode);
    }, 1150);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-2xl flex-col items-center justify-center px-4 py-10">
      {welcomed ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="evidence-panel w-full rounded-3xl p-8 text-center sm:p-12"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-400/15 text-amber-300 shadow-[0_0_40px_rgba(245,185,66,0.35)]">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <div className="font-mono-code text-xs tracking-[0.26em] text-sky-300 uppercase">
            Clearance Granted
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-amber-300 sm:text-4xl">
            WELCOME, DETECTIVE {name.trim().toUpperCase()}!
          </h2>
          {mode === 'team' && teamName.trim() && (
            <div className="mt-2 font-mono-code text-sm text-sky-200">
              SQUAD: {teamName.trim().toUpperCase()}
            </div>
          )}
          <p className="mt-4 font-typewriter text-base text-slate-200 sm:text-lg">
            “You have been assigned a confidential investigation.”
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="evidence-panel w-full rounded-3xl p-6 sm:p-9"
        >
          <div className="flex items-center justify-between gap-2 border-b border-amber-400/20 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/10 text-amber-300">
                <Fingerprint className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-amber-200 sm:text-2xl">
                  Detective Registration
                </h2>
                <p className="font-mono-code text-xs text-slate-400">
                  ISSUE YOUR JUNIOR DETECTIVE CREDENTIAL
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('menu')}
              className="btn-ghost flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Mode Toggle */}
            <div>
              <label className="mb-2 block text-xs font-bold tracking-[0.16em] text-sky-300 uppercase">
                Investigation Mode
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('individual')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                    mode === 'individual'
                      ? 'border-amber-400 bg-amber-400/15 text-amber-200 shadow-[0_0_20px_rgba(245,185,66,0.2)]'
                      : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Individual Mode
                </button>
                <button
                  type="button"
                  onClick={() => setMode('team')}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                    mode === 'team'
                      ? 'border-sky-400 bg-sky-400/15 text-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                      : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Team Mode
                </button>
              </div>
            </div>

            {/* Detective Name */}
            <div>
              <label htmlFor="detective-name" className="mb-2 block text-xs font-bold tracking-[0.16em] text-amber-300 uppercase">
                Detective Name *
              </label>
              <input
                id="detective-name"
                type="text"
                required
                maxLength={32}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya, Arjun, or Team Alpha"
                className="w-full rounded-xl border border-amber-400/30 bg-slate-950/80 px-4 py-3.5 text-base font-semibold text-white placeholder-slate-500 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25"
              />
            </div>

            {/* Team Name */}
            <div>
              <label htmlFor="team-name" className="mb-2 block text-xs font-bold tracking-[0.16em] text-slate-300 uppercase">
                Team Name {mode === 'team' ? '(Recommended)' : '(Optional)'}
              </label>
              <input
                id="team-name"
                type="text"
                maxLength={32}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. Rameswaram Investigators / Class 8A"
                className="w-full rounded-xl border border-slate-600/50 bg-slate-950/80 px-4 py-3.5 text-base font-medium text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25"
              />
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-base tracking-wide cursor-pointer"
            >
              ACCEPT CONFIDENTIAL CASE
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
};
