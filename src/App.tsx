import { useEffect, useRef } from 'react';
import { Board, handleKey } from './components/Board';
import { ClueLists, Connections, CurrentClue, EndPanel } from './components/Panels';
import { analyticsEnabled } from './lib/analytics';
import { openCookieSettings } from './lib/consent';
import { useGame, type Level } from './lib/useGame';
import { profile } from './data/profile';

export default function App() {
  const game = useGame();
  const inputRef = useRef<HTMLInputElement>(null);
  const playRef = useRef<HTMLElement>(null);
  const focus = () => inputRef.current?.focus({ preventScroll: true });

  // Typing works even before the player taps a square.
  const gameRef = useRef(game);
  gameRef.current = game;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t === inputRef.current || t.closest('input, textarea, #cc-main')) return;
      if (/^[a-z]$/i.test(e.key) || e.key.startsWith('Arrow') || e.key === 'Backspace') {
        if (handleKey(gameRef.current, e)) focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const goLevel = (l: Level) => {
    game.setLevel(l);
    playRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const showContact = game.revealed[1] || game.revealed[2] || game.solvedIn(2);

  return (
    <>
      <header className="band top">
        <div className="wrap">
          <p className="who">
            <span>
              <b>{profile.name}</b>, {profile.role}
            </span>
          </p>
          <h1>
            <span>I solve problems.</span> <span>Let's see if you can.</span>
          </h1>
          <p className="sub">Most people hand out their CV. You'll have to earn mine.</p>
          <div className="bar">
            <button className="tab" aria-pressed={game.level === 1} onClick={() => goLevel(1)}>
              Level 1
            </button>
            <button className="tab" aria-pressed={game.level === 2} disabled={!game.open2} onClick={() => goLevel(2)}>
              {game.open2 ? 'Level 2: AI' : 'Level 2: AI, locked'}
            </button>
            {!game.finished(game.level) && (
              <button className="cheat" onClick={game.reveal}>
                Or just cheat.
              </button>
            )}
            {game.hasProgress && (
              <button
                className="cheat reset"
                onClick={() => {
                  if (window.confirm('Clear both levels and start over?')) game.reset();
                }}
              >
                Start over
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="band play" ref={playRef}>
        <div className="wrap">
          <Board game={game} inputRef={inputRef} />
          <CurrentClue
            game={game}
            onNav={(d) => {
              game.jump(d);
              focus();
            }}
          />
          <div className="side">
            <EndPanel game={game} />
            <ClueLists
              game={game}
              onPick={(i) => {
                game.focusWord(i);
                focus();
              }}
            />
            <Connections game={game} />
          </div>
        </div>
      </main>

      {showContact && (
        <section className="band contact" id="contact">
          <div className="wrap">
            <div>
              <h2>Not bad. Let's talk.</h2>
              <p>{profile.pitch}</p>
              <p className="fluent">
                <b>Also fluent in:</b> {profile.alsoFluent.join(', ')}.
              </p>
            </div>
            <div>
              <dl>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </dd>
                <dt>LinkedIn</dt>
                <dd>
                  <a href={profile.linkedin.url}>{profile.linkedin.label}</a>
                </dd>
                <dt>GitHub</dt>
                <dd>
                  <a href={profile.github.url}>{profile.github.label}</a>
                </dd>
                <dt>CV</dt>
                <dd>On request, by email</dd>
                <dt>Based</dt>
                <dd>{profile.location}</dd>
              </dl>
            </div>
          </div>
        </section>
      )}

      <footer className="band">
        <div className="wrap">
          <span>© 2026 {profile.name}</span>
          <span className="links">
            <a href={`${import.meta.env.BASE_URL}privacy.html`}>Privacy</a>
            {analyticsEnabled && (
              <button className="linkbtn" onClick={openCookieSettings}>
                Cookie settings
              </button>
            )}
            <a href={profile.github.repo}>Source code</a>
          </span>
        </div>
      </footer>
    </>
  );
}
