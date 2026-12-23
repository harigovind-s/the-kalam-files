# THE KALAM FILES – Crack the Code

An interactive educational detective mystery game based on **“Little Things Matter”** by **Dr. A. P. J. Abdul Kalam** (*Kerala SCERT Class 8 English Reader – Unit 1: Bonds of Life, Chapter 3*).

Designed for classroom projector play and individual student exploration.

## Features
- **Main Menu & Investigation Board** with red connecting threads, dust particles, polaroid evidence cards, typing tagline, and ambient noir Web Audio sound effects (zero external audio files needed).
- **6 Progressive Levels**:
  1. **Word Detective** — 15 hidden-letter clues (~40% → ~60% → ~70–75% masked), keyboard navigation, timer, hints, skip, scoring tiers.
  2. **Vocabulary Evidence** — 10 drag/click matching pairs + interactive 12×12 Word Search cipher.
  3. **The Twin Suspects** — Folder A (10 Synonyms) & Folder B (10 Antonyms) with streak bonuses.
  4. **Grammar Crime Scene** — 10 reconstructed practice notes across 4 formats (find mistake, choose tense, repair blank, rearrange words).
  5. **A Day in Kalam’s Life** — Sunrise-to-sunset animated sky, symbolic clock, drag/tap chronological daily routine timeline with Golden Detective badge on first-attempt perfection.
  6. **The Final Secret** — 10 comprehension questions decrypting the vault code (`DISCIPLINE`) to unseal the case.
- **Teacher Mode** — No login required: projector/fullscreen mode, timer toggle, individual/team mode, progress table, level restarts, unlock-all demo switch, leaderboard reset, and built-in **Editable Question Bank** (JSON import/export/reset).
- **Leaderboard & Printable Certificate** — LocalStorage persistence with clean landscape `@media print` certificate styling.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Editing Questions

Teachers can edit questions in either of two ways:
1. Open **Teacher Mode → Question Bank** inside the app to edit, export, or import JSON directly.
2. Edit [src/data/questionBank.ts](src/data/questionBank.ts) directly in code.
