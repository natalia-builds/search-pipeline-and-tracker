# Operations

How the project runs day to day. For what it is and why, see the [README](../README.md). For rules, see [`CLAUDE.md`](../CLAUDE.md); the full rules for issues and pull requests are under [Planning, building and reviewing](#planning-building-and-reviewing).

## Where things live

| What | Where |
| --- | --- |
| Code and history | <https://github.com/natalia-builds/search-pipeline-and-tracker> |
| Open work | [GitHub Issues](https://github.com/natalia-builds/search-pipeline-and-tracker/issues). No further roadmap stages are planned (see the README Roadmap). Fixes and upkeep go in the [Maintenance milestone](https://github.com/natalia-builds/search-pipeline-and-tracker/milestone/1), and new features go to the [local app](https://github.com/natalia-builds/search-pipeline-tracker-app). |
| Live site | <https://natalia-builds.github.io/search-pipeline-and-tracker/> |
| Publishing workflow | [`.github/workflows/publish.yml`](../.github/workflows/publish.yml) |

## Running it locally

```bash
npm ci            # install exactly the packages package-lock.json lists, as CI does
npm run dev       # start a private preview at http://localhost:4321/search-pipeline-and-tracker/
npm test          # run the automated tests
npm run build     # build the finished site into dist/
npm run preview   # serve the built site from dist/
```

`npm install` also works for everyday development, but it may change `package-lock.json`.

## Publishing

The `build` job of the "Test and publish" workflow installs the packages, runs the tests and builds the site on every pull request. When something is merged into `main`, the `publish` job then deploys the built site to GitHub Pages. Anything merged goes public.

The "Protect main" ruleset (repository Settings, Rules) requires a pull request, blocks force pushes and deletion of `main`, applies to the maintainer too, and requires the `build` check to pass. It requires no approving reviews, because the maintainer is the only reviewer. The check is required by its exact name, so renaming the `build` job leaves the old name required and blocks every merge until the ruleset is edited to match. The `publish` job is not required, because it only runs after a merge.

After a merge, check that both jobs of the run for the merge commit succeeded:

```bash
gh run list --branch main --limit 1
```

## Scheduled jobs

Not yet.

## Outside accounts and secrets

| Service | Used for | Where the key lives |
| --- | --- | --- |
| GitHub Pages | Hosting the live site | No key. The workflow publishes with GitHub's built-in permissions (`pages: write`, `id-token: write`). |

GitHub's Dependabot alerts are turned on for the repository (repository Settings). They compare `package-lock.json` with GitHub's list of known security problems, show matches on the repository's Security tab, and notify the maintainer as their GitHub notification settings say. Dependabot's automatic fix pull requests ("security updates") are off. They were turned on on 2026-12-06, with no open alerts at the time.

## Recurring chores

### A security finding from `npm audit`

A finding usually arrives as a Dependabot alert (see [Outside accounts and secrets](#outside-accounts-and-secrets)). Dependabot lists each advisory separately, so its count can be higher than `npm audit`'s, which counts each package once. `npm audit --omit=dev` leaves out tools used only to build and test: a finding there may affect the live site, so handle it first. Don't use `npm audit fix --force` or move a package back a major version without a decision recorded in an Issue.

1. Open an Issue naming the package, the finding and the fixed version.
2. On its own branch, update only that package.
3. Confirm the result with `npm ls <package>` and `npm audit`.
4. Run `npm test` and `npm run build`.
5. If the package affects the PDF (`jspdf`), run `npm run preview` on `main` and download the resume PDF from the sample data, then do the same on the branch. List any difference in the pull request.

### npm warns that a package has install scripts not yet covered by `allowScripts`

npm 11 skips install scripts that `allowScripts` in `package.json` does not list.

1. Run `npm install-scripts ls` to see which packages have unreviewed scripts.
2. Read what each script does, in `node_modules/<package>/package.json` and in the file it runs.
3. Record the decision with `npm install-scripts approve <package>` or `npm install-scripts deny <package>`. This edits `allowScripts` in `package.json`. To change an earlier decision, first delete the package's entry from `allowScripts`: `approve` refuses a package that is already denied.
4. Commit the change in a pull request that names the package and the reason.

Two packages are denied ([#15](https://github.com/natalia-builds/search-pipeline-and-tracker/issues/15)): `core-js` runs a `postinstall` that only prints a funding banner, and `fsevents` is the macOS file watcher, which ships a prebuilt binary.

## Planning, building and reviewing

Work is split between two Claude models: a more capable one (Opus) plans and reviews, and a faster one (Sonnet, at medium effort) builds. The plan lives in the GitHub Issue, so a build chat needs nothing else to start.

Every chat opens in the project folder, so `CLAUDE.md` loads automatically, and handles one task. Before a chat ends, everything important is written down in the repository or on GitHub.

1. **Plan (Opus):** open a chat, choose Opus, and type `/next`. It reads `CLAUDE.md`, the README Roadmap, open pull requests and the earliest open milestone, then recommends what comes next. Once told to start, it settles the open decisions, then rewrites the Issue so it can be built without further choices: numbered steps naming the files and commands, Done-when checkboxes, and what is out of scope. Work too big for one short session is split into several Issues. A planned Issue gets the `ready to build` label; one still waiting on a decision gets `needs a detailed plan`.
2. **Build (Sonnet):** open a new chat, choose Sonnet and medium effort in the model picker, and type `/build <number>`. It reads the Issue and the project's docs, works on a new branch, runs the tests and the build, checks the change in a browser, and opens a pull request that says what was and wasn't tested. It stops and asks if the Issue is unclear. One Issue per chat.
3. **Review (Opus):** bring the pull request back to a `/next` chat. The review checks the change against the Issue, runs the tests and the build, tries it in a browser (awkward inputs, a 375px width, dark mode, the keyboard), and checks that the README and docs are still accurate. Small fixes go on the pull request's branch. Only verified Done-when boxes are ticked, and merging stays with the maintainer.

Issues that change the same files are built one at a time, each merged before the next starts, so they don't conflict.

**Issues and pull requests.** Every issue starts from a template in `.github/ISSUE_TEMPLATE/`, the two GitHub offers on "New issue": `task.md` for build work, or `decision.md` for a choice that ends in a record under `docs/decisions/`. Every Done-when item is a real checkbox. Before a pull request is merged, only the boxes that were actually verified are ticked, and a comment on the issue says what was not. "Tests and the build pass" is ticked only once CI is green on the pull request, and a box is never ticked just because the issue is closing. The pull request description says "Closes #N" when every box is verified, so the merge closes the issue, and "Part of #N" while any box is still unverified, so the issue stays open. Commit messages always say "Part of #N". GitHub treats a closing word next to an issue number as closing it even when negated, so none is used for an issue that should stay open. While the maintainer is the only contributor, the templates assign new issues to the maintainer, and issues made with `gh issue create` pass `--assignee @me`. When a second person starts contributing, the assignee line is removed from both templates and `--assignee @me` is no longer passed, so whoever takes an issue assigns themselves.
