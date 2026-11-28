import { describe, expect, it } from 'vitest';
import { level1, level2 } from '../data/puzzles';
import {
  buildPuzzle,
  isLinkFound,
  isPuzzleSolved,
  isWordSolved,
  jumpWord,
  moveFrom,
  normalize,
  revealOrder,
  stepInWord,
  type Fill,
  type PuzzleDef,
} from './crossword';

const tiny: PuzzleDef = {
  rows: 3,
  cols: 3,
  words: [
    { a: 'CAT', q: 'Pet', r: 0, c: 0, d: 'across', n: 1 },
    { a: 'COW', q: 'Moo', r: 0, c: 0, d: 'down', n: 1 },
  ],
  links: [{ a: 'CAT', b: 'COW', text: 'Farm' }],
};

const solve = (def: PuzzleDef): Fill => {
  const p = buildPuzzle(def);
  return Object.fromEntries([...p.cells].map(([k, c]) => [k, c.ch]));
};

describe('buildPuzzle', () => {
  it('shares crossing cells and finds the link cell', () => {
    const p = buildPuzzle(tiny);
    expect(p.cells.size).toBe(5);
    expect(p.links[0].cell).toBe(0);
  });

  it('rejects clashing letters', () => {
    const bad = { ...tiny, words: [tiny.words[0], { ...tiny.words[1], a: 'DOG' }] };
    expect(() => buildPuzzle(bad)).toThrow(/clash/);
  });

  it('rejects links between words that do not cross', () => {
    const bad = { ...tiny, links: [{ a: 'CAT', b: 'CAT', text: '' }, { a: 'CAT', b: 'NOPE', text: '' }] };
    expect(() => buildPuzzle(bad)).toThrow();
  });

  it.each([
    ['level 1', level1],
    ['level 2', level2],
  ])('%s data is consistent and every link crosses', (_, def) => {
    const p = buildPuzzle(def);
    expect(p.links.length).toBeGreaterThan(0);
    expect(isPuzzleSolved(p, solve(def))).toBe(true);
  });
});

describe('solving', () => {
  it('detects solved words and found links', () => {
    const p = buildPuzzle(tiny);
    const fill: Fill = { 0: 'C', 1: 'A', 2: 'T' };
    expect(isWordSolved(p, fill, 0)).toBe(true);
    expect(isWordSolved(p, fill, 1)).toBe(false);
    expect(isLinkFound(p, fill, p.links[0])).toBe(false);
    expect(isLinkFound(p, { ...fill, 3: 'O', 6: 'W' }, p.links[0])).toBe(true);
  });
});

describe('navigation', () => {
  const p = buildPuzzle(tiny);

  it('steps inside a word and stops at its ends', () => {
    expect(stepInWord(p, { cell: 0, dir: 'across' }, 1).cell).toBe(1);
    expect(stepInWord(p, { cell: 2, dir: 'across' }, 1).cell).toBe(2);
    expect(stepInWord(p, { cell: 0, dir: 'down' }, -1).cell).toBe(0);
  });

  it('flips direction when the cell has no word that way', () => {
    expect(normalize(p, 1, 'down').dir).toBe('across');
  });

  it('jumps to the next word on its first empty cell', () => {
    expect(jumpWord(p, { 0: 'C', 3: 'O' }, { cell: 0, dir: 'across' }, 1)).toEqual({ cell: 6, dir: 'down' });
  });

  it('moves with arrows and ignores moves off the grid', () => {
    expect(moveFrom(p, { cell: 0, dir: 'across' }, 1, 0)).toEqual({ cell: 3, dir: 'down' });
    expect(moveFrom(p, { cell: 0, dir: 'across' }, -1, 0)).toEqual({ cell: 0, dir: 'across' });
  });

  it('orders the reveal diagonally and skips correct cells', () => {
    expect(revealOrder(p, { 0: 'C' })).toEqual([1, 3, 2, 6]);
  });
});
