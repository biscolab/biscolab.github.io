import { isLinkFound, isWordSolved } from '../lib/crossword';
import type { Game } from '../lib/useGame';

export function CurrentClue({ game, onNav }: { game: Game; onNav: (delta: 1 | -1) => void }) {
  const { p, fill, sel, word } = game;
  const w = p.words[word];
  const link = p.links.find((l) => l.cell === sel.cell);
  return (
    <div className="now" aria-live="polite">
      <button className="nav" aria-label="Previous clue" onClick={() => onNav(-1)}>
        ←
      </button>
      <div>
        <p className="meta">
          {w.n} {w.d === 'across' ? 'Across' : 'Down'}
        </p>
        <p className="q">{w.q}</p>
        {link && (
          <p className="link">
            {isLinkFound(p, fill, link) ? link.text : 'Project crossing. Solve both words to read it.'}
          </p>
        )}
      </div>
      <button className="nav" aria-label="Next clue" onClick={() => onNav(1)}>
        →
      </button>
    </div>
  );
}

export function ClueLists({ game, onPick }: { game: Game; onPick: (i: number) => void }) {
  const { p, fill, word } = game;
  return (
    <div className="lists">
      {(['across', 'down'] as const).map((d) => (
        <section key={d}>
          <h3>{d === 'across' ? 'Across' : 'Down'}</h3>
          <ol>
            {p.words.map((w, i) =>
              w.d !== d ? null : (
                <li key={w.a} className={['clue', i === word && 'on', isWordSolved(p, fill, i) && 'ok'].filter(Boolean).join(' ')}>
                  <button onClick={() => onPick(i)}>
                    <span>{w.n}</span>
                    <span>
                      {w.q} <em>({w.a.length})</em>
                    </span>
                  </button>
                </li>
              ),
            )}
          </ol>
        </section>
      ))}
    </div>
  );
}

export function Connections({ game }: { game: Game }) {
  const { p, fill } = game;
  const found = p.links.filter((l) => isLinkFound(p, fill, l));
  const hidden = p.links.length - found.length;
  return (
    <section>
      <h3>Project crossings</h3>
      {found.length > 0 && (
        <ol className="conn">
          {found.map((l) => (
            <li key={l.cell}>
              <b>
                {p.words[l.ia].a} × {p.words[l.ib].a}
              </b>{' '}
              {l.text}
            </li>
          ))}
        </ol>
      )}
      {hidden > 0 && (
        <p className="hidden-count">
          {hidden === p.links.length ? '' : 'Still '}
          {hidden} {hidden === 1 ? 'crossing' : 'crossings'} marked in red in the grid.
        </p>
      )}
    </section>
  );
}

export function EndPanel({ game }: { game: Game }) {
  const { level, finished, solvedIn, revealed } = game;
  if (!finished(level)) return null;
  const cheated = revealed[level] && !solvedIn(level);
  if (level === 1)
    return (
      <section className="end">
        <h2>{cheated ? 'Solution revealed.' : 'Not bad. Ready for level 2?'}</h2>
        <p>Level 2: eight words on AI.</p>
        <button className="go" onClick={() => game.setLevel(2)}>
          Play level 2: AI
        </button>
      </section>
    );
  return (
    <section className="end">
      <h2>{cheated ? 'Solution revealed.' : "Not bad. Let's talk."}</h2>
      <p>Contacts below.</p>
    </section>
  );
}
