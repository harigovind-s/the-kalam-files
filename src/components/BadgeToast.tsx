import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Clock, Crown, Flame, Medal, Shield, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { BADGE_CATALOG } from '../store/gameState';

const ICONS = {
  shield: Shield,
  award: Award,
  medal: Medal,
  crown: Crown,
  clock: Clock,
  flame: Flame,
};

export const BadgeToast: React.FC = () => {
  const { recentBadge, dismissBadge } = useGame();
  const info = recentBadge ? BADGE_CATALOG[recentBadge] : null;
  const Icon = info ? ICONS[info.icon as keyof typeof ICONS] ?? Award : Award;

  return (
    <AnimatePresence>
      {info && (
        <motion.div
          key={info.id}
          initial={{ opacity: 0, y: -40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="fixed right-4 top-20 z-50 no-print max-w-xs"
        >
          <div
            className="flex items-center gap-3 rounded-2xl border bg-[#0b1222]/95 p-4 shadow-2xl backdrop-blur-xl"
            style={{ borderColor: info.color }}
          >
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
              style={{
                borderColor: info.color,
                backgroundColor: `${info.color}22`,
                color: info.color,
                boxShadow: `0 0 22px ${info.color}44`,
              }}
            >
              <Icon className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-mono-code text-[10px] font-bold tracking-[0.2em] text-amber-300 uppercase">
                Badge Unlocked!
              </div>
              <div className="truncate font-display text-sm font-bold text-white">{info.title}</div>
              <div className="text-xs text-slate-300">{info.subtitle}</div>
            </div>
            <button
              onClick={dismissBadge}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close badge notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
