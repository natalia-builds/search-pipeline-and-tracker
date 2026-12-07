# Job Search Tracker

A free, open-source job search tracker that runs entirely in the browser. It started as a personal Claude artifact and was rebuilt as a standalone static site so anyone can use it.

## Principles

- **Private by default:** all data stays in the person's browser (`localStorage`, key `spt.library`). No accounts, no server, no analytics, no outside requests (fonts and libraries are bundled, not loaded from CDNs). Don't add any of these without a decision recorded in an Issue.
- **Nothing personal built in:** every check and threshold comes from the person's Settings. Never hard-code a name, employer, number, or city.
- **Backups matter:** browser data can be cleared, so keep backup download and restore working, and keep old backups loading. If the saved data's shape changes, raise `SCHEMA_VERSION` in `src/lib/types.ts` and handle older data in `normalize` in `src/lib/storage.ts`.
- **Never lose data silently:** if saved data can't be read, set a copy aside before anything overwrites it, and tell the person.

## Where things live

- [`docs/operations.md`](docs/operations.md): where things run, how publishing works, and the recurring maintenance chores.
- `src/lib/`: logic with tests (Markdown, diff, checks, storage and backups, PDF, sample data).
- `src/scripts/app.ts`: the interactive page (rendering and event handling).
- `src/pages/index.astro`: the page shell. `src/styles/app.css`: styles and color tokens.
- `scripts/preview-a11y.mjs` (`npm run preview:a11y`): serves the built site with axe for the accessibility checks. It copies axe into `dist/` only while it runs; never add that copy to `npm run build`, so axe is never published.
- `docs/`: the README screenshot and the resume formatting guide. Keep the README's "Status" and "Limitations" honest when things change, and state only facts that can be verified.
- `.github/ISSUE_TEMPLATE/`: `task.md` and `decision.md`. Start every issue from one of them. Before merging, tick only the Done-when boxes that were actually verified. A pull request says "Closes #N" only when every box is verified, otherwise "Part of #N". The full rules for issues and pull requests are in [Planning, building and reviewing](docs/operations.md#planning-building-and-reviewing).

## Accessibility

Everything must meet **WCAG 2.2 Level AA**: real HTML controls, full keyboard use with visible focus, labels on every field, errors linked to their field with `aria-invalid`, changes announced through the `#status` live region, 4.5:1 text contrast in light and dark mode, never color alone, and no sideways scrolling at 375px. The page redraws its sections, so keep focus on the control the person was using (`render(focusTarget)`). Say what was and wasn't tested.

Before every pull request that changes the page, run the checks in [`docs/accessibility-checks.md`](docs/accessibility-checks.md): the axe scan (`npm run preview:a11y`), then the checks by hand, and list the results by WCAG criterion.

## Publishing

The live site is <https://natalia-builds.github.io/search-pipeline-and-tracker/>. The GitHub Actions workflow in `.github/workflows/publish.yml` tests and builds every pull request, and publishes to GitHub Pages when something is merged into `main`. Anything merged goes public, so review before merging. The site lives under `/search-pipeline-and-tracker/`, so file addresses must go through `import.meta.env.BASE_URL`, never a bare `/`.

## Workflow

- Never commit directly to `main`. Use a short-lived branch and a pull request with one purpose.
- GitHub enforces that with the "Protect main" ruleset, which also requires the `build` check by its exact name. Renaming the `build` job in `.github/workflows/publish.yml` blocks every merge until the ruleset is edited to match: see [Publishing](docs/operations.md#publishing).
- Run `npm test` and `npm run build` before every commit.
- Check changes in a browser: awkward inputs, a 375px phone width, and dark mode.
- This repository is public. Never commit personal resume data or secrets.

## Explaining the work

The maintainer is learning to code. Explain each step and command in plain language before running it, including why teams work this way.
