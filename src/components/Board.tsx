import { useRef, type KeyboardEvent } from 'react';
import type { Game } from '../lib/useGame';

const KEYS: Record<string, (g: Game) => void> = {
  Backspace: (g) => g.erase(),
  Delete: (g) => g.erase(),
  ArrowRight: (g) => g.move(0, 1),
  ArrowLeft: (g) => g.move(0, -1),
  ArrowDown: (g) => g.move(1, 0),
  ArrowUp: (g) => g.move(-1, 0),
  ' ': (g) => g.flip(),
};

/** Shared keyboard handling, also used when a key is pressed with nothing focused. */
export function handleKey(g: Game, e: KeyboardEvent | globalThis.KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey) return false;
  if (/^[a-z]$/i.test(e.key)) g.type(e.key.toUpperCase());
  else if (e.key === 'Tab' || e.key === 'Enter') g.jump(e.shiftKey ? -1 : 1);
  else if (KEYS[e.key]) KEYS[e.key](g);
  else return false;
  e.preventDefault();
  return true;
}

export function Board({ game, inputRef }: { game: Game; inputRef: React.RefObject<HTMLInputElement | null> }) {
  const { p, fill, sel, wordCells, solvedCells, fresh } = game;
  const linkCells = new Set(p.links.map((l) => l.cell));
  const pointerDown = useRef(false);

  const cells = [];
  for (let k = 0; k < p.rows * p.cols; k++) {
    const cell = p.cells.get(k);
    if (!cell) {
      cells.push(<div key={k} aria-hidden="true" />);
      continue;
    }
    const cls = ['cell', solvedCells.has(k) && 'ok', wordCells.has(k) && 'word', k === sel.cell && 'sel', fresh.has(k) && 'pop']
      .filter(Boolean)
      .join(' ');
    cells.push(
      <div
        key={k}
        className={cls}
        role="gridcell"
        aria-label={`${cell.num ? `${cell.num}, ` : ''}${fill[k] ?? 'empty'}`}
        onPointerDown={(e) => {
          e.preventDefault();
          pointerDown.current = true;
          game.tap(k);
          inputRef.current?.focus({ preventScroll: true });
        }}
      >
        {cell.num && <i>{cell.num}</i>}
        <b>{fill[k] ?? ''}</b>
        {linkCells.has(k) && <u />}
      </div>,
    );
  }

  return (
    <div className="boardbox">
      <div
        className="board"
        role="grid"
        aria-label={`Crossword, level ${game.level}`}
        style={{ gridTemplateColumns: `repeat(${p.cols}, minmax(0, 1fr))`, maxWidth: p.cols * 42 }}
      >
        {cells}
      </div>
      <input
        ref={inputRef}
        className="key"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-label="Type a letter"
        onKeyDown={(e) => handleKey(game, e)}
        onInput={(e) => {
          // Mobile keyboards often skip keydown for letters: read the value instead.
          const el = e.currentTarget;
          const v = el.value.replace(/[^a-z]/gi, '');
          el.value = '';
          if (v) game.type(v.slice(-1).toUpperCase());
        }}
      />
    </div>
  );
}
