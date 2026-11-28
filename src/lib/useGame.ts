import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { level1, level2 } from '../data/puzzles';
import { track } from './analytics';
import {
  buildPuzzle,
  firstSelection,
  isPuzzleSolved,
  isWordSolved,
  jumpWord,
  moveFrom,
  normalize,
  revealOrder,
  stepInWord,
  wordAt,
  type Dir,
  type Fill,
  type Selection,
} from './crossword';

export type Level = 1 | 2;

export const puzzles = { 1: buildPuzzle(level1), 2: buildPuzzle(level2) } as const;

interface Saved {
  level: Level;
  fill: Record<Level, Fill>;
  revealed: Record<Level, boolean>;
}

const STORAGE_KEY = 'rb-crossword-v1';
const empty: Saved = { level: 1, fill: { 1: {}, 2: {} }, revealed: { 1: false, 2: false } };

function load(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...empty, ...(JSON.parse(raw) as Saved) };
  } catch {
    /* storage unavailable or corrupt: start fresh */
  }
  return empty;
}

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useGame() {
  const [saved, setSaved] = useState<Saved>(load);
  const level = saved.level;
  const p = puzzles[level];
  const fill = saved.fill[level];
  const [sel, setSel] = useState<Selection>(() => firstSelection(puzzles[load().level]));
  const [fresh, setFresh] = useState<Set<number>>(() => new Set());
  const revealTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* private mode: progress simply isn't kept */
    }
  }, [saved]);

  useEffect(() => {
    if (!fresh.size) return;
    const t = setTimeout(() => setFresh(new Set()), 500);
    return () => clearTimeout(t);
  }, [fresh]);

  const solvedIn = (l: Level) => isPuzzleSolved(puzzles[l], saved.fill[l]);
  const finished = (l: Level) => solvedIn(l) || saved.revealed[l];
  const open2 = finished(1);

  const word = wordAt(p, sel);
  const wordCells = useMemo(() => new Set(p.words[word].cells), [p, word]);
  const solvedCells = useMemo(() => {
    const s = new Set<number>();
    p.words.forEach((w, i) => isWordSolved(p, fill, i) && w.cells.forEach((k) => s.add(k)));
    return s;
  }, [p, fill]);

  const setFill = useCallback(
    (next: Fill) => setSaved((s) => ({ ...s, fill: { ...s.fill, [s.level]: next } })),
    [],
  );

  const setLevel = (l: Level) => {
    if (l === 2 && !open2) return;
    setSaved((s) => ({ ...s, level: l }));
    setSel(firstSelection(puzzles[l]));
  };

  const select = (cell: number, dir?: Dir) => setSel(normalize(p, cell, dir ?? sel.dir));

  /** A second tap on the selected cell switches direction where two words cross. */
  const tap = (cell: number) => {
    const c = p.cells.get(cell)!;
    const crossing = c.words.across !== undefined && c.words.down !== undefined;
    if (cell === sel.cell && crossing) setSel({ cell, dir: sel.dir === 'across' ? 'down' : 'across' });
    else select(cell);
  };

  const type = (ch: string) => {
    const next = { ...fill, [sel.cell]: ch };
    const popped = new Set<number>();
    p.words.forEach((w, i) => {
      if (!isWordSolved(p, fill, i) && isWordSolved(p, next, i)) w.cells.forEach((k) => popped.add(k));
    });
    if (popped.size) setFresh(popped);
    if (!isPuzzleSolved(p, fill) && isPuzzleSolved(p, next)) track('level_complete', { level });
    setFill(next);
    setSel(stepInWord(p, sel, 1));
  };

  const erase = () => {
    const target = fill[sel.cell] ? sel : stepInWord(p, sel, -1);
    const next = { ...fill };
    delete next[target.cell];
    setFill(next);
    setSel(target);
  };

  const reveal = () => {
    const l = level;
    const order = revealOrder(p, fill);
    track('reveal', { level: l });
    setSaved((s) => ({ ...s, revealed: { ...s.revealed, [l]: true } }));
    const put = (keys: number[]) =>
      setSaved((s) => {
        const f = { ...s.fill[l] };
        keys.forEach((k) => (f[k] = puzzles[l].cells.get(k)!.ch));
        return { ...s, fill: { ...s.fill, [l]: f } };
      });
    if (reducedMotion()) return put(order);
    revealTimers.current = order.map((k, i) =>
      setTimeout(() => {
        put([k]);
        setFresh(new Set([k]));
      }, i * 16),
    );
  };

  const hasProgress =
    saved.revealed[1] || saved.revealed[2] || Object.keys(saved.fill[1]).length > 0 || Object.keys(saved.fill[2]).length > 0;

  /** Clears both levels and goes back to level 1 (level 2 unlocks only after level 1). */
  const reset = () => {
    revealTimers.current.forEach(clearTimeout);
    revealTimers.current = [];
    track('reset', { level });
    setSaved(empty);
    setFresh(new Set());
    setSel(firstSelection(puzzles[1]));
  };

  return {
    level,
    p,
    fill,
    sel,
    word,
    wordCells,
    solvedCells,
    fresh,
    open2,
    solvedIn,
    finished,
    revealed: saved.revealed,
    setLevel,
    select,
    tap,
    type,
    erase,
    reveal,
    reset,
    hasProgress,
    move: (dr: number, dc: number) => setSel(moveFrom(p, sel, dr, dc)),
    jump: (delta: 1 | -1) => setSel(jumpWord(p, fill, sel, delta)),
    flip: () => select(sel.cell, sel.dir === 'across' ? 'down' : 'across'),
    focusWord: (i: number) => {
      const w = p.words[i];
      setSel({ cell: w.cells.find((k) => !fill[k]) ?? w.cells[0], dir: w.d });
    },
  };
}

export type Game = ReturnType<typeof useGame>;
