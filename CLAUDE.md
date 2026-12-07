# CodeBay (codebay.org)

Static vanilla-JS learning site: lessons, bootcamp, problems, career paths, Code Auction. See README.md for the map.

## Tests: every change keeps them green, and adds its own

- `npm ci` once (Playwright and a local CodeMirror), then `npm test`: the browser suite in `tests/` (smoke on every page at
  desktop and phone width, problems, learning features, account features with a fake account and board). It starts a
  local server on :8765 itself. In a Claude Code cloud container, the preinstalled Chromium is used (PLAYWRIGHT_BROWSERS_PATH).
- `npm run check:data` (content: lessons, reference solutions, bootcamp steps, concept examples) and
  `npm run check:browser` (web/SQL steps and debug challenges in the real judge; needs `npm run serve` running).
- `cd tools/rules && npm ci && npm test` for `firestore.rules` (needs Java).
- The **Tests** workflow (`.github/workflows/ci.yml`) runs all of it on every PR and on main. Don't merge a red PR,
  and don't release a main commit whose Tests run isn't green.
- A new feature or a bug fix comes with a test in `tests/` that fails without it.

## Shipping a change: always finish with a release

codebay.org is served by the Vercel project of the private repo `Rijan726018/codebay`, which builds the codelearner
commit named in its `codelearner.sha`. Merging here does NOT update codebay.org on its own. After every merge to
`main` in this repo:

0. Wait for the Tests workflow to pass on the merged `main` commit.
1. In `Rijan726018/codebay` (branch off `master`), set `codelearner.sha` to this repo's new `main` commit
   (`git rev-parse origin/main`), commit, push, open a PR ("Release codelearner <short sha>: <what changed>") and merge it.
   Vercel deploys merges to `master` automatically.
2. About a minute later, check codebay.org serves the new files, e.g. compare
   `curl -sSL https://codebay.org/<file> | md5sum` with `git show origin/main:<file> | md5sum` for the files you changed.
3. If `firestore.rules` changed, tell the user to paste it into Firebase → Firestore → Rules → Publish (it is not
   deployed by this flow).

Never ask the user to press Redeploy in Vercel for a normal update; the release PR does it.
