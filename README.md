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

## Deploy on GitHub Pages

The site lives in `biscolab/biscolab.github.io` and is served at **https://robertobelotti.com**.
Every push to `main` runs `.github/workflows/deploy.yml`: tests, build, publish to GitHub Pages.

One-time setup (GitHub, repository settings):

1. **Settings > Pages > Build and deployment > Source:** GitHub Actions.
2. **Verify the domain** (account level, once): github.com/settings/pages > **Add a domain** > `robertobelotti.com`. Add the TXT record GitHub shows (`_github-pages-challenge-biscolab`) in Cloudflare DNS, then click **Verify**. This also releases the domain if another GitHub account claims it ("custom domain is already taken").
3. **Settings > Pages > Custom domain:** `robertobelotti.com`, then Save and tick **Enforce HTTPS** once the certificate is ready.
4. **Settings > Environments > github-pages > Deployment branches and tags:** allow `main` (by default only the default branch, `master`, may deploy).
5. **Settings > Secrets and variables > Actions > Variables:** add `GA_MEASUREMENT_ID` = `G-XXXXXXXXXX`. Without it the site ships with no analytics and no cookie banner.

DNS is on Cloudflare: `robertobelotti.com` and `www` must point to GitHub Pages
(A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; `www` CNAME `biscolab.github.io`).
If the records are proxied (orange cloud), set Cloudflare **SSL/TLS** to **Full**, not Flexible, to avoid redirect loops.

The `CNAME` file in the repository root is kept for reference only: with a GitHub Actions deploy, the custom domain is the one set in Settings > Pages.

## Changing the puzzle

Clues can be edited directly in `src/data/puzzles.ts`. Changing answers needs a new layout: update the word lists in `tools/generate-grid.py`, run it, and copy the positions from `grid.json`. The tests fail if letters clash or a connection pair stops crossing.

## Before going live

- [ ] Real email, LinkedIn and GitHub in `src/data/profile.ts`
- [ ] Contact email and date in `privacy.html`
- [ ] `GA_MEASUREMENT_ID` repository variable
- [ ] Repository link in the footer (`profile.github.repo`)

## License

MIT, see [LICENSE](LICENSE).
