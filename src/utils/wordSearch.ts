export interface GridPlacement {
  word: string;
  cells: Array<{ r: number; c: number }>;
}

export interface WordSearchData {
  size: number;
  grid: string[][];
  placements: GridPlacement[];
}

const DIRECTIONS: Array<[number, number]> = [
  [0, 1], // horizontal right
  [1, 0], // vertical down
  [1, 1], // diagonal down-right
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateWordSearch(words: string[], size = 12): WordSearchData {
  const cleanWords = words
    .map((w) => w.toUpperCase().replace(/[^A-Z]/g, ''))
    .filter((w) => w.length >= 3 && w.length <= size)
    .sort((a, b) => b.length - a.length);

  // Deterministic-friendly retry loop to ensure every word fits cleanly
  for (let attempt = 0; attempt < 20; attempt++) {
    const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
    const placements: GridPlacement[] = [];
    let allPlaced = true;

    for (const word of cleanWords) {
      let placed = false;
      for (let tryCount = 0; tryCount < 140; tryCount++) {
        const [dr, dc] = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
        const maxR = dr === 0 ? size - 1 : size - word.length;
        const maxC = dc === 0 ? size - 1 : size - word.length;
        if (maxR < 0 || maxC < 0) continue;

        const r0 = Math.floor(Math.random() * (maxR + 1));
        const c0 = Math.floor(Math.random() * (maxC + 1));

        let fits = true;
        const cells: Array<{ r: number; c: number }> = [];
        for (let i = 0; i < word.length; i++) {
          const r = r0 + dr * i;
          const c = c0 + dc * i;
          const existing = grid[r][c];
          if (existing !== '' && existing !== word[i]) {
            fits = false;
            break;
          }
          cells.push({ r, c });
        }

        if (fits) {
          cells.forEach(({ r, c }, idx) => {
            grid[r][c] = word[idx];
          });
          placements.push({ word, cells });
          placed = true;
          break;
        }
      }
      if (!placed) {
        allPlaced = false;
        break;
      }
    }

    if (allPlaced) {
      // Fill empty cells with random letters
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c] === '') {
            grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
          }
        }
      }
      return { size, grid, placements };
    }
  }

  // Fallback safe deterministic horizontal/vertical layout
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill('A'));
  const placements: GridPlacement[] = [];
  cleanWords.forEach((word, idx) => {
    const r = idx % size;
    const cells: Array<{ r: number; c: number }> = [];
    for (let i = 0; i < word.length && i < size; i++) {
      grid[r][i] = word[i];
      cells.push({ r, c: i });
    }
    placements.push({ word, cells });
  });
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const partOfWord = placements.some((p) => p.cells.some((cell) => cell.r === r && cell.c === c));
      if (!partOfWord) {
        grid[r][c] = ALPHABET[(r * 7 + c * 11) % ALPHABET.length];
      }
    }
  }
  return { size, grid, placements };
}

export function getLineCells(
  start: { r: number; c: number },
  end: { r: number; c: number }
): Array<{ r: number; c: number }> | null {
  const dr = end.r - start.r;
  const dc = end.c - start.c;
  const absR = Math.abs(dr);
  const absC = Math.abs(dc);

  // Only allow straight horizontal, vertical, or 45-degree diagonal lines
  if (dr !== 0 && dc !== 0 && absR !== absC) return null;

  const steps = Math.max(absR, absC);
  if (steps === 0) return [start];
  const stepR = dr === 0 ? 0 : dr / absR;
  const stepC = dc === 0 ? 0 : dc / absC;

  const cells: Array<{ r: number; c: number }> = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({ r: start.r + stepR * i, c: start.c + stepC * i });
  }
  return cells;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
