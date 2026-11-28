# I solve problems. Let's see if you can.

Personal website of **Roberto Belotti**: instead of a CV, a two-level crossword where every answer is a skill and every clue is a problem I have solved. Crossing words mark real projects where those skills met.

- **Level 1, the core:** live broadcast, cloud, security, development, ventures, leadership.
- **Level 2, AI:** unlocked after level 1.
- **Or just cheat:** one click reveals the grid and the contact details, for the busy.

## Stack

| Part | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript | Small typed components, strict mode |
| Build | Vite | Static output for GitHub Pages |
| Tests | Vitest | Puzzle logic is pure and fully unit-tested |
| Consent | [vanilla-cookieconsent](https://github.com/orestbida/cookieconsent) v3 | Open source, GDPR-oriented, no vendor |
| Analytics | Google Analytics 4 | Loaded **only after consent**; nothing is requested from Google before |
| Deploy | GitHub Actions + Pages | Test, build and deploy on every push to `main` |

## Project layout

```
src/
  data/puzzles.ts       clues, answers, grid positions, project connections
  data/profile.ts       name, role, contacts (edit before going live)
  lib/crossword.ts      pure puzzle logic (building, solving, navigation)
  lib/crossword.test.ts unit tests
  lib/useGame.ts        game state, progress saved in localStorage
  lib/consent.ts        cookie banner configuration
  lib/analytics.ts      GA4 loader, enabled/disabled by consent
  components/           board, current clue, clue lists, connections, end panel
privacy.html            privacy notice linked from the banner (second Vite page)
tools/generate-grid.py  layout generator for the grids
```

## Run locally

```bash
npm ci
npm run dev        # http://localhost:5173
npm test
npm run build      # output in dist/
```

To try the cookie banner locally, copy `.env.example` to `.env.local` and set a GA4 ID. Without an ID the site sets no optional cookies and shows no banner.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: tests, build, publish to GitHub Pages.
The GA4 measurement ID is read from the repository variable `GA_MEASUREMENT_ID`; without it the site ships with no analytics and no cookie banner.

## Changing the puzzle

Clues can be edited directly in `src/data/puzzles.ts`. Changing answers needs a new layout: update the word lists in `tools/generate-grid.py`, run it, and copy the positions from `grid.json`. The tests fail if letters clash or a connection pair stops crossing.

## Before going live

- [ ] Real email, LinkedIn and GitHub in `src/data/profile.ts`
- [ ] Contact email and date in `privacy.html`
- [ ] `GA_MEASUREMENT_ID` repository variable
- [ ] Repository link in the footer (`profile.github.repo`)

## License

MIT, see [LICENSE](LICENSE).
