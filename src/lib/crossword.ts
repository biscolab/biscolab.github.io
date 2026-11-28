export type Dir = 'across' | 'down';

export interface WordDef {
  a: string;
  q: string;
  r: number;
  c: number;
  d: Dir;
  n: number;
}

export interface LinkDef {
  a: string;
  b: string;
  text: string;
}

export interface PuzzleDef {
  rows: number;
  cols: number;
  words: WordDef[];
  links: LinkDef[];
}

export interface Word extends WordDef {
  cells: number[];
}

export interface Cell {
  ch: string;
  r: number;
  c: number;
  words: Partial<Record<Dir, number>>;
  num?: number;
}

export interface Link {
  ia: number;
  ib: number;
  cell: number;
  text: string;
}

export interface Puzzle {
  rows: number;
  cols: number;
  words: Word[];
  cells: Map<number, Cell>;
  links: Link[];
}

/** Letters typed by the player, keyed by cell index (row * cols + col). */
export type Fill = Record<number, string>;

export interface Selection {
  cell: number;
  dir: Dir;
}

export function buildPuzzle(def: PuzzleDef): Puzzle {
  const cells = new Map<number, Cell>();
  const words: Word[] = def.words.map((w, i) => {
    const list: number[] = [];
    for (let j = 0; j < w.a.length; j++) {
      const r = w.r + (w.d === 'down' ? j : 0);
      const c = w.c + (w.d === 'down' ? 0 : j);
      const key = r * def.cols + c;
      const existing = cells.get(key);
      if (existing && existing.ch !== w.a[j]) {
        throw new Error(`Letter clash at ${r},${c}: ${existing.ch} vs ${w.a[j]} (${w.a})`);
      }
      const cell = existing ?? { ch: w.a[j], r, c, words: {} };
      cell.words[w.d] = i;
      if (j === 0) cell.num = w.n;
      cells.set(key, cell);
      list.push(key);
    }
    return { ...w, cells: list };
  });

  const indexOf = (answer: string) => {
    const i = words.findIndex((w) => w.a === answer);
    if (i < 0) throw new Error(`Unknown word in link: ${answer}`);
    return i;
  };
  const links = def.links.map((l) => {
    const ia = indexOf(l.a);
    const ib = indexOf(l.b);
    const cell = words[ia].cells.find((k) => words[ib].cells.includes(k));
    if (cell === undefined) throw new Error(`${l.a} and ${l.b} do not cross`);
    return { ia, ib, cell, text: l.text };
  });

  return { rows: def.rows, cols: def.cols, words, cells, links };
}

export const isWordSolved = (p: Puzzle, fill: Fill, i: number) =>
  p.words[i].cells.every((k) => fill[k] === p.cells.get(k)?.ch);

export const isPuzzleSolved = (p: Puzzle, fill: Fill) => p.words.every((_, i) => isWordSolved(p, fill, i));

export const isLinkFound = (p: Puzzle, fill: Fill, l: Link) => isWordSolved(p, fill, l.ia) && isWordSolved(p, fill, l.ib);

/** Index of the word under the selection, falling back to the other direction. */
export function wordAt(p: Puzzle, sel: Selection): number {
  const cell = p.cells.get(sel.cell);
  if (!cell) throw new Error(`No cell ${sel.cell}`);
  return (cell.words[sel.dir] ?? cell.words[sel.dir === 'across' ? 'down' : 'across'])!;
}

/** Keeps the requested direction if the cell has a word that way, otherwise flips. */
export function normalize(p: Puzzle, cell: number, dir: Dir): Selection {
  const c = p.cells.get(cell);
  if (!c) throw new Error(`No cell ${cell}`);
  return { cell, dir: c.words[dir] !== undefined ? dir : dir === 'across' ? 'down' : 'across' };
}

export function firstSelection(p: Puzzle): Selection {
  const w = p.words.find((x) => x.d === 'across') ?? p.words[0];
  return { cell: w.cells[0], dir: w.d };
}

/** Cell after `sel` inside its word, or the same cell at the end of the word. */
export function stepInWord(p: Puzzle, sel: Selection, delta: 1 | -1): Selection {
  const cells = p.words[wordAt(p, sel)].cells;
  const at = cells.indexOf(sel.cell);
  const next = cells[at + delta];
  return next === undefined ? sel : { ...sel, cell: next };
}

/** Next word in clue order (across first, then down), starting on its first empty cell. */
export function jumpWord(p: Puzzle, fill: Fill, sel: Selection, delta: 1 | -1): Selection {
  const n = p.words.length;
  const i = (wordAt(p, sel) + delta + n) % n;
  const w = p.words[i];
  return { cell: w.cells.find((k) => !fill[k]) ?? w.cells[0], dir: w.d };
}

/** Moves to the nearest letter cell in a straight line, skipping gaps. */
export function moveFrom(p: Puzzle, sel: Selection, dr: number, dc: number): Selection {
  const start = p.cells.get(sel.cell)!;
  let r = start.r;
  let c = start.c;
  for (;;) {
    r += dr;
    c += dc;
    if (r < 0 || c < 0 || r >= p.rows || c >= p.cols) return sel;
    const key = r * p.cols + c;
    if (p.cells.has(key)) return normalize(p, key, dr ? 'down' : 'across');
  }
}

/** Cells still to reveal, ordered diagonally from the top-left for the reveal animation. */
export function revealOrder(p: Puzzle, fill: Fill): number[] {
  return [...p.cells.entries()]
    .filter(([k, cell]) => fill[k] !== cell.ch)
    .sort(([, a], [, b]) => a.r + a.c - (b.r + b.c))
    .map(([k]) => k);
}
