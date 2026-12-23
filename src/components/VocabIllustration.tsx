import React from 'react';
import { BookOpen } from 'lucide-react';
import type { VocabPair } from '../types/game';

interface VocabIllustrationProps {
  visualKey?: VocabPair['visualKey'];
  word: string;
}

/**
 * Custom illustrated scene cards that visually teach the meaning
 * of the 5 key vocabulary words in Case 02: Vocabulary Evidence.
 */
export const VocabIllustration: React.FC<VocabIllustrationProps> = ({ visualKey, word }) => {
  switch (visualKey) {
    case 'sanctions':
      return (
        <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="Illustration of sanctions: locked supply gate restricting food and goods">
          <defs>
            <linearGradient id="bg-sanc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e1522" />
              <stop offset="100%" stopColor="#0b1222" />
            </linearGradient>
          </defs>
          <rect width="360" height="200" rx="18" fill="url(#bg-sanc)" />
          {/* Ground */}
          <rect x="0" y="154" width="360" height="46" rx="0" fill="#131a2c" />
          <line x1="0" y1="154" x2="360" y2="154" stroke="#334155" strokeWidth="2" />

          {/* Supply crate left (waiting) */}
          <g transform="translate(36,92)">
            <rect width="74" height="62" rx="6" fill="#92400e" stroke="#f59e0b" strokeWidth="2" />
            <line x1="0" y1="20" x2="74" y2="20" stroke="#78350f" strokeWidth="2" />
            <line x1="0" y1="42" x2="74" y2="42" stroke="#78350f" strokeWidth="2" />
            <line x1="37" y1="0" x2="37" y2="62" stroke="#78350f" strokeWidth="2" />
            <text x="37" y="36" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="bold" fontFamily="monospace">
              FOOD
            </text>
          </g>

          {/* Supply arrow blocked */}
          <g>
            <line x1="118" y1="122" x2="162" y2="122" stroke="#f59e0b" strokeWidth="4" strokeDasharray="6 5" />
            <polygon points="160,114 174,122 160,130" fill="#f59e0b" />
          </g>

          {/* Red barrier gate / padlock */}
          <g transform="translate(174,42)">
            <rect x="2" y="14" width="12" height="98" rx="3" fill="#475569" />
            <rect x="18" y="14" width="12" height="98" rx="3" fill="#475569" />
            <rect x="-12" y="48" width="56" height="16" rx="4" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.5" />
            <rect x="-12" y="76" width="56" height="16" rx="4" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.5" />
            {/* Lock body */}
            <path d="M 6 42 V 28 A 10 10 0 0 1 26 28 V 42" fill="none" stroke="#e2e8f0" strokeWidth="4.5" />
            <rect x="0" y="38" width="32" height="26" rx="5" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
            <circle cx="16" cy="49" r="3.5" fill="#78350f" />
            <line x1="16" y1="52" x2="16" y2="58" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Empty basket / waiting town right */}
          <g transform="translate(248,96)">
            <rect width="74" height="58" rx="8" fill="#0f172a" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
            <text x="37" y="27" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold" fontFamily="monospace">
              EMPTY
            </text>
            <text x="37" y="42" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              TOWN
            </text>
          </g>

          {/* Official stamp */}
          <g transform="translate(180,26) rotate(-6)">
            <rect x="-66" y="-13" width="132" height="24" rx="4" fill="rgba(220,38,38,0.18)" stroke="#ef4444" strokeWidth="2" />
            <text x="0" y="3" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="bold" fontFamily="monospace" letterSpacing="1.5">
              RESTRICTED
            </text>
          </g>

          <text x="180" y="180" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Official rules blocking or limiting trade &amp; supplies
          </text>
        </svg>
      );

    case 'editorials':
      return (
        <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="Illustration of editorials: newspaper opinion page with pen and speech bubble">
          <defs>
            <linearGradient id="bg-edit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#122136" />
              <stop offset="100%" stopColor="#0a1120" />
            </linearGradient>
          </defs>
          <rect width="360" height="200" rx="18" fill="url(#bg-edit)" />

          {/* Newspaper sheet */}
          <g transform="translate(46,24) rotate(-3)">
            <rect width="206" height="142" rx="6" fill="#f8ecd4" stroke="#d4b886" strokeWidth="2" />
            {/* Masthead */}
            <rect x="12" y="12" width="182" height="20" rx="2" fill="#1e293b" />
            <text x="103" y="26" textAnchor="middle" fill="#f8ecd4" fontSize="11" fontWeight="bold" fontFamily="serif" letterSpacing="1">
              DAILY TIMES
            </text>
            {/* Opinion badge */}
            <rect x="12" y="40" width="90" height="15" rx="2" fill="#0284c7" />
            <text x="57" y="51" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="monospace">
              EDITOR&apos;S VIEW
            </text>
            {/* Highlighted editorial lines */}
            <rect x="12" y="62" width="112" height="6" rx="2" fill="#b45309" opacity="0.85" />
            <rect x="12" y="74" width="112" height="5" rx="2" fill="#64748b" />
            <rect x="12" y="84" width="104" height="5" rx="2" fill="#64748b" />
            <rect x="12" y="94" width="112" height="5" rx="2" fill="#64748b" />
            <rect x="12" y="104" width="96" height="5" rx="2" fill="#64748b" />
            <rect x="12" y="114" width="112" height="5" rx="2" fill="#64748b" />
            {/* Right column */}
            <rect x="136" y="42" width="58" height="36" rx="3" fill="#cbd5e1" />
            <circle cx="165" cy="57" r="8" fill="#475569" />
            <path d="M 151 74 Q 165 64 179 74" fill="#475569" />
            <rect x="136" y="86" width="58" height="5" rx="2" fill="#94a3b8" />
            <rect x="136" y="96" width="50" height="5" rx="2" fill="#94a3b8" />
            <rect x="136" y="106" width="58" height="5" rx="2" fill="#94a3b8" />
            <rect x="136" y="116" width="44" height="5" rx="2" fill="#94a3b8" />
          </g>

          {/* Opinion speech bubble */}
          <g transform="translate(226,28)">
            <rect width="106" height="54" rx="14" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
            <polygon points="16,53 28,53 12,69" fill="#38bdf8" />
            <text x="53" y="24" textAnchor="middle" fill="#082f49" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
              OPINION
            </text>
            <text x="53" y="40" textAnchor="middle" fill="#0c4a6e" fontSize="10" fontWeight="600">
              on today&apos;s news
            </text>
          </g>

          {/* Fountain pen */}
          <g transform="translate(254,132) rotate(-32)">
            <rect x="0" y="-7" width="66" height="14" rx="4" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
            <polygon points="0,-7 -20,0 0,7" fill="#fef3c7" stroke="#78350f" strokeWidth="1.5" />
            <circle cx="-8" cy="0" r="2" fill="#0f172a" />
          </g>

          <text x="180" y="185" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Articles sharing the newspaper editor&apos;s opinion
          </text>
        </svg>
      );

    case 'crescendo':
      return (
        <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="Illustration of crescendo: bars and wave rising steadily to a bright peak">
          <defs>
            <linearGradient id="bg-cres" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#0b1222" />
              <stop offset="100%" stopColor="#261b12" />
            </linearGradient>
            <linearGradient id="bar-cres" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <rect width="360" height="200" rx="18" fill="url(#bg-cres)" />

          {/* Rising bars */}
          {[
            { x: 42, h: 18 },
            { x: 74, h: 28 },
            { x: 106, h: 42 },
            { x: 138, h: 58 },
            { x: 170, h: 76 },
            { x: 202, h: 96 },
            { x: 234, h: 118 },
            { x: 266, h: 134 },
          ].map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={152 - b.h}
              width="22"
              height={b.h}
              rx="5"
              fill="url(#bar-cres)"
              opacity={0.45 + i * 0.08}
            />
          ))}

          {/* Rising trend arrow */}
          <path d="M 38 134 Q 160 112 296 34" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="286,28 308,26 297,46" fill="#fde047" />

          {/* Peak star burst */}
          <g transform="translate(310,24)">
            <circle cx="0" cy="0" r="14" fill="rgba(253,224,71,0.22)" />
            <text x="0" y="5" textAnchor="middle" fill="#fde047" fontSize="16" fontWeight="bold">
              ★
            </text>
          </g>

          {/* Labels */}
          <text x="54" y="124" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="bold" fontFamily="monospace">
            SOFT
          </text>
          <text x="180" y="122" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="bold" fontFamily="monospace">
            LOUDER...
          </text>
          <text x="312" y="54" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="bold" fontFamily="monospace">
            PEAK!
          </text>

          <text x="180" y="182" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Gradually rising higher until reaching peak intensity
          </text>
        </svg>
      );

    case 'rationing':
      return (
        <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="Illustration of rationing: dividing one loaf into equal fixed shares">
          <defs>
            <linearGradient id="bg-rat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#12211d" />
              <stop offset="100%" stopColor="#0a1220" />
            </linearGradient>
          </defs>
          <rect width="360" height="200" rx="18" fill="url(#bg-rat)" />

          {/* One scarce loaf on top */}
          <g transform="translate(110,20)">
            <rect width="140" height="44" rx="20" fill="#d97706" stroke="#fde68a" strokeWidth="2.5" />
            <path d="M 35 6 V 38 M 70 4 V 40 M 105 6 V 38" stroke="#78350f" strokeWidth="2.5" strokeDasharray="5 3" />
            <text x="70" y="27" textAnchor="middle" fill="#fffbeb" fontSize="11" fontWeight="bold" fontFamily="monospace">
              SCARCE SUPPLY
            </text>
          </g>

          {/* Dividing arrows */}
          <g stroke="#34d399" strokeWidth="2.5" fill="none">
            <path d="M 140 68 L 62 96" />
            <path d="M 164 68 L 140 96" />
            <path d="M 196 68 L 220 96" />
            <path d="M 220 68 L 298 96" />
          </g>

          {/* 4 equal share trays */}
          {[
            { x: 26, label: 'FAMILY 1' },
            { x: 106, label: 'FAMILY 2' },
            { x: 186, label: 'FAMILY 3' },
            { x: 266, label: 'FAMILY 4' },
          ].map((slot) => (
            <g key={slot.label} transform={`translate(${slot.x},98)`}>
              <rect width="68" height="58" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
              {/* Small equal loaf slice */}
              <rect x="16" y="12" width="36" height="22" rx="6" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.5" />
              <text x="34" y="27" textAnchor="middle" fill="#451a03" fontSize="9" fontWeight="bold" fontFamily="monospace">
                1/4
              </text>
              <text x="34" y="48" textAnchor="middle" fill="#6ee7b7" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
                {slot.label}
              </text>
            </g>
          ))}

          <text x="180" y="182" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Giving each person a small, fixed, equal share
          </text>
        </svg>
      );

    case 'humility':
      return (
        <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="Illustration of humility: big trophy set aside with a grounded, modest figure bowing kindly">
          <defs>
            <linearGradient id="bg-hum" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#16203a" />
              <stop offset="100%" stopColor="#0b1120" />
            </linearGradient>
          </defs>
          <rect width="360" height="200" rx="18" fill="url(#bg-hum)" />

          {/* Ground line */}
          <line x1="28" y1="154" x2="332" y2="154" stroke="#334155" strokeWidth="2" />

          {/* Left: Loud bragging bubble crossed out */}
          <g transform="translate(36,42)">
            <rect width="98" height="46" rx="12" fill="rgba(244,63,94,0.12)" stroke="#fb7185" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="49" y="22" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="bold">
              &quot;I&apos;m the best!&quot;
            </text>
            <text x="49" y="36" textAnchor="middle" fill="#fda4af" fontSize="9">
              (Boasting)
            </text>
            <line x1="8" y1="8" x2="90" y2="38" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="90" y1="8" x2="8" y2="38" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Center: Modest smiling person */}
          <g transform="translate(180,68)">
            <circle cx="0" cy="0" r="18" fill="#fcd34d" />
            {/* gentle smile */}
            <path d="M -7 4 Q 0 11 7 4" fill="none" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-6" cy="-4" r="2.2" fill="#451a03" />
            <circle cx="6" cy="-4" r="2.2" fill="#451a03" />
            {/* body */}
            <path d="M -22 86 Q -22 24 0 24 Q 22 24 22 86 Z" fill="#38bdf8" opacity="0.9" />
            {/* folded grateful hands */}
            <path d="M -8 48 L 0 36 L 8 48" fill="none" stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Golden trophy on low modest shelf */}
          <g transform="translate(248,88)">
            <path d="M 8 10 H 48 V 24 A 20 20 0 0 1 8 24 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
            <rect x="24" y="42" width="8" height="12" fill="#d97706" />
            <rect x="14" y="54" width="28" height="12" rx="3" fill="#b45309" />
            <text x="28" y="30" textAnchor="middle" fill="#451a03" fontSize="12" fontWeight="bold">
              ★
            </text>
          </g>

          {/* Warm thank you badge */}
          <g transform="translate(226,38)">
            <rect width="102" height="36" rx="10" fill="rgba(52,211,153,0.16)" stroke="#34d399" strokeWidth="1.8" />
            <text x="51" y="22" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="bold">
              &quot;Thank you!&quot; ✓
            </text>
          </g>

          <text x="180" y="182" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
            Staying modest &amp; grateful, never proud or boastful
          </text>
        </svg>
      );

    default:
      return (
        <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-amber-400/25 bg-slate-950/70 p-6 text-center">
          <BookOpen className="mb-3 h-12 w-12 text-amber-300" />
          <div className="font-display text-2xl font-bold text-white">{word}</div>
        </div>
      );
  }
};
