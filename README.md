# CodeBay

Learn to code from your first line to world-class engineering, then auction the projects you build. Everything runs in the browser, and it is live at **https://codebay.org/**. (This site used to be called CodeLearner; the repository keeps that name. See [Hosting and the codebay.org address](#hosting-and-the-codebayorg-address).) It combines five ways of learning and a Code Auction:

| Section | Inspired by | What's in it |
|---|---|---|
| **Bootcamp** | freeCodeCamp | 17 step-by-step courses, 198 auto-checked steps, in five tracks. **Web foundations:** *Build Your First Web Page*, *CSS Layout Lab*, *Accessible HTML*, *JavaScript & the DOM*. **Python:** *Python from Zero*, *Python Strings & Text*, *Python Functions in Depth*, *Python Data & Objects*, *Python Errors & Testing*. **JavaScript:** *JavaScript from Zero*, *JavaScript Array Methods*, *Regular Expressions*, *Async JavaScript*. **Data & SQL:** *SQL from Zero*, *SQL Analytics*, *SQL Data Modeling*. **Computer science:** *Algorithms with Python*. Pick one or more tracks to focus on, and star a main course: Continue and the Today page take you back to it first |
| **Build & Learn** | project tutorials | 19 guided projects, 148 checked steps grouped into milestones: pick a project (a to-do app, calculator, quiz game, expense tracker, focus timer, memory game, habit tracker, Hangman, text adventure, text analyzer, bank system, maze solver, tic-tac-toe AI, Markdown converter, shopping cart, library database, music streaming analytics and more), see the finished thing running, then build it one step at a time with the concept, an example, the task, checks, hints and links to the matching core lessons. Every project page also has a hand-picked video to watch first, why the project matters, its common mistakes and key takeaways |
| **Learn: the 10,000-Hour Map** | university curricula | 9 stages, 215 daily lessons and 1,171 questions, from Base Camp to distributed systems, with module exams, test-outs and spaced repetition. Each lesson runs in a research-backed order: a warm-up guess, the reading with key terms, a hand-picked short video followed by a recall prompt, a worked example you predict before running, common mistakes, a try-it task, explain it back, questions answered with a confidence rating, and key takeaways |
| **Career Paths** | roadmap.sh | 26 phased roadmaps (468 topics) for Frontend, Backend, Full-Stack, Design, AI, ML, Data Science/Engineering/Analysis, Security, DevOps, Cloud, SRE, iOS, Android, Games, Systems, Embedded, Robotics, Blockchain, Graphics/XR, Quantum, QA, Databases and Architecture, plus a path-finder quiz. Follow as many paths as you like: each followed path is listed under Your paths and gets its own card on the Today page |
| **Problems** | LeetCode | 144 problems across 15 patterns, judged in the browser in Python or JavaScript against hidden tests, with a **warm-up** before each new problem (the big idea, a worked example and "what does this print?"), **reviews** that bring solved problems back from a blank editor at growing gaps, a **mastery level** for every concept, an **Explain it simply** panel (the problem in plain words, and a kid-friendly card with a runnable example for every idea it uses), hints, common mistakes for every problem, pattern guides with a video for each pattern, a key takeaway in each editorial, and a link to find a walkthrough |

Around them:
- **Code Auction**: list one of your cloud projects from the Editor, with a title, description, starting price and an end time (1 to 7 days). Others bid in US dollars; each bid must beat the last by at least $1, the seller can't bid on their own lot, and nobody can bid after the end. Buyers see the file names and sizes, not the code. CodeBay doesn't take payment yet: when a lot ends with a bid, the seller and the winner get a private deal thread to agree how to pay, and the seller releases the files once paid. The winner then copies them into their own projects. See [Code Auction](#code-auction).
- **Editor**: your own multi-file projects in Python (with importable modules), JavaScript, SQL or HTML/CSS/JS with a live preview and console. It autosaves, downloads files, and any Build & Learn project can be copied in to keep building.
- **Practice clock**: counts active practice time per section and time you log by hand. It shows your hours toward 10,000, a daily goal, a year heatmap and a projected finish date.
- **Sign in with Google**: progress, review cards, practice hours and editor projects sync to your account (see [Accounts and cloud sync](#accounts-and-cloud-sync)).
- **Confidence ratings**: every answer is checked with *Guessing*, *Fairly sure* or *Certain*. Confident misses are flagged, lucky guesses come back tomorrow instead of moving up a box, and your profile shows how often each rating is right. The Method page explains the research behind each lesson step, with sources.
- **Rewards**: coins for every lesson, exam, problem, step, project, course, career path, badge, level, practice day and streak milestone, worked out from real progress like XP so nothing pays twice. Three daily and three weekly challenges (the same for everyone on a given date) pay extra, with a bonus for clearing them all. Coins buy streak freezes (used automatically when you miss a day), accent colours and titles; nothing educational costs coins. A leaderboard ranks everyone with XP, signed in or not, by progress: XP earned this week (the default), all-time XP, current streaks and coins earned, plus last week's final standings. It shows your exact rank among everyone, who you need to pass and by how much, who is chasing you, how far you've moved since yesterday, and your league for the week (Bronze, Silver, Gold, Platinum, Diamond, Legend). Each week's top three win 500 / 300 / 150 coins. Only a display name (random until you change it) and numbers are shown, the board is public, and you can leave it.
- A dashboard with "continue" cards, today's challenges and a problem of the day, plus XP, levels, ranks and 38 badges.
- A Ctrl/⌘ K search across everything, light and dark themes, and backup/restore of progress.

## Hosting and the codebay.org address

GitHub Pages builds and hosts the files (`.github/workflows/pages.yml`, on every push to `main`). People reach them at **codebay.org**:
- The codebay.org Vercel project (repository `Rijan726018/codebay`) clones this repository during its build and serves the files itself. After each GitHub Pages deploy, the workflow calls that project's Deploy Hook (repository secret `VERCEL_DEPLOY_HOOK`) so codebay.org rebuilds with the latest files.
- A short script at the top of `index.html` moves anyone who opens the old `rijan726018.github.io/codelearner` address to codebay.org. It first checks that `https://codebay.org/site.json` answers as this site, so it never sends people to a broken address.
- Browsers keep saved progress per address. The move carries this browser's `tenk2-*` and `cl-*` keys in the URL fragment, which is never sent to a server, and codebay.org writes them only where it has nothing of its own yet. Above about 1.5 MB it shows a notice instead, pointing to sign-in or Profile → backup.
- Signing in is per address too. After the move, people sign in once more on codebay.org, which only works once `codebay.org` is in Firebase's authorized domains (step 3 below).

Search engines get `<link rel="canonical" href="https://codebay.org/">`, Open Graph tags and `og-image.png` for link previews, a WebSite JSON-LD block, `robots.txt` and `sitemap.xml`.

To get into Google, add `codebay.org` as a **Domain** property in [Google Search Console](https://search.google.com/search-console), prove you own it with the TXT record it gives you (at your DNS provider; Vercel's **Domains → codebay.org → DNS Records** if Vercel runs the DNS), then submit `https://codebay.org/sitemap.xml` under **Sitemaps** and request indexing of the home page under **URL inspection**. Routes are hash URLs (`#/problems`), which search engines treat as the one home page.

## Run it locally

No build step. Serve the folder over HTTP; web workers and WebAssembly don't run from `file://`.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Progress saves in your browser's localStorage. URLs are hash routes (`#/problem/two-sum`, `#/path/ai-engineer`), so the back button and deep links work.

## Where it runs

The app was built to run as a private Claude artifact. There it saves progress and code drafts to your account and offers a hint-only AI tutor, through the artifact runtime's `db`, `user` and `sample` capabilities. Run anywhere else, for example locally or on GitHub Pages, it falls back to localStorage and hides the tutor.

To republish it as an artifact, remove the first three lines of `index.html` (doctype, charset and viewport), because the artifact host adds its own.

## Accounts and cloud sync

"Sign in with Google" uses [Firebase](https://firebase.google.com/): Authentication for the Google sign-in, and Firestore for the data. Until `firebase-config.js` holds a config, the sign-in button is hidden and everything saves in the browser.

How it works:
- **Storage:** each person's data lives under `users/{uid}/docs/{docId}`. The docs are progress (`v2progress`), review cards (`v2srs`), code drafts, and one doc per editor project plus an index (`ws-index`). Each is stored as a JSON string.
- **Access:** `firestore.rules` lets a signed-in person read and write only their own documents.
- **Leaderboard:** everyone who earns XP gets an entry in `boards/all/entries/{uid}` and `boards/w-YYYY-MM-DD/entries/{uid}` (the week starting Monday) holding a display name, title, XP, level, coins, streak and this week's XP, plus practice time: measured seconds all time and this week, the same split by section, and time logged by hand kept apart (it is never counted in anyone's hours). The boards are public: anyone can read them, signed in or not, and the home page shows this week's top five. Only the owner can write or delete their entry, and the rules check every field's type and range, so an entry can never carry an email or photo. People who joined while the board was visible only to signed-in learners get a one-time notice that it's now public, with a button to leave. Joining is automatic: the first time someone has XP they're added under a random name such as `QuietFalcon27` (never their real name), and a one-time notice on the board shows that name with a box to change it and a button to leave. Leaving is remembered, so nobody is put back on. A learner who hasn't signed in gets a guest session through Firebase **Anonymous** sign-in, used only to write their own entry; if they sign in with Google later, the guest entry is removed first, so they appear once. With Anonymous sign-in switched off, guests simply aren't listed. Leaving the board deletes the entries. Each row shows hours this week and in total, two more rankings sort by them, and the **Analytics** tab (also a button on the board) shows where everyone's time goes, each learner's split by section, your own numbers, and how the clock counts time: 5 seconds every 5 seconds while the tab is visible, you've interacted in the last 2 minutes (or code is running), and you're on a learning page. If a site's published rules predate practice time, entries are saved without it and the board keeps working. Your rank comes from a Firestore count query and your neighbours from range queries on the same field, both covered by Firestore's automatic single-field indexes, so no extra index setup is needed.
- **Signing in:** progress from that browser is merged into the account, so nothing is lost. Maps are unioned, scores, reps and seconds keep the larger value, and editor projects keep the newest copy.
- **Signing out:** the browser's copy is cleared, so the next person starts fresh.

To switch it on (about 10 minutes, free on the Spark plan):

1. In the [Firebase console](https://console.firebase.google.com/), create a project. Google Analytics is optional.
2. Turn on Google sign-in: **Build → Authentication → Get started → Sign-in method → Google → Enable**, then choose a support email and save. On the same page, enable **Anonymous** too: it lets learners who haven't signed in appear on the leaderboard.
3. Allow the site's address: **Authentication → Settings → Authorized domains → Add domain**, and add `codebay.org` (and `www.codebay.org` if you use it) plus `rijan726018.github.io`. `localhost` is already listed.
4. Create the database: **Build → Firestore Database → Create database**. Pick a location near your users and start in **production mode**.
5. Paste in the access rules: on **Firestore → Rules**, replace the contents with `firestore.rules` from this repository, then **Publish**.
6. Get the web config: **Project settings (gear) → General → Your apps → Web (`</>`)**. Register an app (no hosting needed) and copy the `firebaseConfig` values into `firebase-config.js` as `window.CL_FIREBASE = {...}`.
7. Commit and push. GitHub Pages redeploys, and the **Sign in** button appears in the header.

The web config values identify the project but aren't secrets; the rules decide who can read what.

**Already set up before the leaderboard, the Code Auction or practice time on the leaderboard existed?** Repeat step 5: paste the current `firestore.rules` into **Firestore → Rules** and **Publish**. Until then the leaderboard tab says it isn't switched on, and everything else, coins and challenges included, keeps working. Scores are reported by each person's browser, so a determined person could post a fake score; the rules only bound the numbers. Treat the board as friendly motivation, not a contest with prizes.

## Code Auction

Each lot is `auctions/{id}`, readable by anyone, with three subcollections:

| Path | Holds | Who can read | Who can write |
|---|---|---|---|
| `auctions/{id}` | title, description, language, file names and sizes, starting price, end time, top bid, top bidder, bid count, status, released | anyone | the seller creates it; bidders update only the top-bid fields; the seller can withdraw it before the first bid and release the files after the end |
| `bids/{n}` | bidder, public name, amount, time | anyone | the bidder, in the same write as the lot update, with `n` = the new bid count |
| `vault/files` | the project files as JSON | the seller; the winner once released | the seller, once, together with the lot |
| `deal/{msg}` | messages between seller and winner | those two, after the end | those two, after the end |

`firestore.rules` checks every bid: signed in, not the seller, not already the top bidder, before the end, at least the starting price for the first bid and at least $1 over the last one after that, and matched by a bid record with the same amount. Lots can't be deleted. `tools/rules/test_rules.mjs` runs 57 checks (auction, leaderboard and practice time) against the Firestore emulator against the Firestore emulator.

The lists use single-field queries on `endsAt` and `sellerUid`, covered by Firestore's automatic indexes. Each person's public trading name and the lots they bid on live in their progress doc (`P.auction`).

Not built yet: payments (Stripe Connect with escrow would replace the deal thread), extending the end time when a bid lands in the last minutes, reporting a lot, and email notifications when you're outbid or win. Until payment is built in, a winner can fail to pay and a seller can fail to release. The deal thread and the bid history are the only record.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Page shell and the whole design system (CSS): a minimal monochrome interface (charcoal in dark mode), green and red only for passed and failed, code in VS Code's own colours (Light/Dark Modern), and the motion layer (headline reveals, scroll reveals, the scroll-filled statement, the sliding nav pill, page transitions), all off under reduced motion |
| `ui.js` | Icons, theme, toasts, confetti, search palette, XP/levels/badges, Home and Profile views |
| `app.js` | Routing, persistence, Dashboard, Learn map, lessons, exams, review, practice, projects, method; quiz engine; spaced repetition |
| `runner.js` | Code editor widget (CodeMirror 5), runners and drafts |
| `clock.js` | Practice clock: active-time tracking, time logged by hand, the clock view and the Today card |
| `editor.js` | The Editor: multi-file projects, running and previews, autosave, and merging with the account |
| `cloud.js`, `firebase-config.js`, `firestore.rules` | Sign in with Google and cloud sync through Firebase |
| `auction.js` | The Code Auction: browse lots, a lot page with live bids, list a project, the deal thread |
| `rewards.js` | Coins, daily and weekly challenges, streak freezes, the rewards shop and the leaderboard |
| `judge.js` | Test harnesses for problems (Python and JavaScript) and checkers for bootcamp and project steps (stdout, source, DOM/CSS, SQL results, and web apps driven in a sandboxed frame) |
| `problems.js`, `bootcamp.js`, `paths.js` | The Problems, Bootcamp and Build & Learn, and Career Paths views |
| `mastery.js` | Warm-up predictions, the problem review queue, concept mastery levels (Your concepts), the hint ladder and debug challenges |
| `session.js` | Focus sessions: the 50-minute timer, break prompt and session recap |
| `analytics.js` | Anonymous usage stats and the owner's Insights page |
| `aibuild.js` | Build anything: Claude designs a Build & Learn project for any idea at the learner's level, verified step by step in the browser judge before it's shown |
| `explain.js` | Learn it twice: the **Simply put** box that opens every lesson before the engineer's version; the **walkthrough** player that plays a worked example or a step-through diagram like a short video (the code types itself, a subtitle per step, variables as they change, play/pause, scrubber, speed, optional read-aloud, then *Run it for real*); **Words**, the glossary built from every lesson's key terms, with terms in lesson text turned into tap-to-define buttons and a searchable `#/words` page; and the **practice rank** (Seedling, Explorer, Apprentice, Builder, Engineer, Pro at 0/5/25/75/200/500 practice-clock hours) on the Today page and the clock, with how long the next rank takes at your recent pace |
| `theme.css` | The editorial design layered over `index.html`'s base styles: Instrument Serif headlines and Inter Tight text (self-hosted in `fonts/`, both under the SIL Open Font License), a warm off-white / near-black palette with one mint accent, square uppercase buttons that fill with mint on hover, mint marker underlines, and the styles for the graphics below; light and dark |
| `graphics.js` | The graphics and motion for that design: floating 3D "code bits" around the home hero, the Today launch card and page headers (they bob, follow the pointer and drift on scroll), a turning *Learn · Build · Trade* stamp, ticker bands of topics, cards that rise in as they scroll into view, headings that wipe in, and a mint scroll-progress line. Re-applied whenever a page renders; nothing moves under reduced motion |
| `fonts/` | The self-hosted web fonts and their licences |
| `launch.js` | The Today page launch area: hero with the next step and a live editor, drifting syntax tokens, the 60-second puzzle, count-up stats and tilting cards |
| `py-worker.js`, `sql-worker.js` | Run Python (Pyodide) and SQL (sql.js) off the main thread |
| `data/s0.json` … `data/s8.json`, `data/research.json` | Core curriculum content and the learning-science summary |
| `data/problems.json`, `data/bootcamp.json`, `data/projects.json`, `data/paths/` | Generated content (see below) |
| `tools/` | Content sources, builders and validators |
| `pyodide/`, `sqljs/` | Pyodide 0.26.4 and sql.js 1.10.3 runtimes |

## Editing content

Problems, bootcamp courses, guided projects and career paths are written as Python source in `tools/` (`problems_src.py`, `problems_more*.py`, `bootcamp_src.py`, `bootcamp_more*.py`, `projects_src/`) and built into JSON. Every expected output is computed from reference solutions, and the checkers run every reference solution through the real judge code (and check that every step's starter code fails).

```bash
python3 tools/build_problems.py && node tools/check_problems.mjs     # 144 problems × Python + JavaScript
python3 tools/build_bootcamp.py && python3 tools/build_projects.py
node tools/check_bootcamp.mjs                                         # Python/JS steps of courses and projects
python3 -m http.server 8765 & NODE_PATH=$(npm root -g) node tools/check_in_browser.cjs   # HTML, web-app and SQL steps, in Chromium
python3 tools/build_paths.py                                         # validates ids, icons, links and core-module references
python3 tools/merge_lessons.py                                       # merges lesson videos, Simply put and why/terms/mistakes/takeaways into data/sN.json
python3 tools/merge_extras.py                                        # merges project and pattern videos, project and problem mistakes and takeaways
python3 tools/validate.py data/s*.json                               # core curriculum schema
```

**Build anything** (`aibuild.js`, server in the private `codebay` repo at `api/build.js`). On the Build & Learn page, type what you want to build, pick Python, JavaScript or a web page and a level (one is suggested from your progress), and Claude designs a project for it: milestones, small steps that each teach one idea, a working solution per step and automatic checks, pitched to what you already know (your solved problems and mastered concepts are sent along). Before you see it, the browser runs every step through CodeBay's own judge: each step's solution must pass all its checks and the code it starts from must fail at least one. Failures go back to Claude for up to two repair rounds; if a late step still fails, the project is cut before it, and if an early one does, nothing is shown. Builds are saved in the browser and your account, and their steps count like any other. It needs Google sign-in, and the server needs `ANTHROPIC_API_KEY` in Vercel (see the codebay README for the switches: model, daily limit, an email allowlist). Each build costs Claude API credit, so set a monthly spend limit on the key.

**Mastery** (`mastery.js`). Built on three habits that make knowledge stick:
- *Predict first.* The first time you open a problem, a warm-up shows one concept card (the big idea you haven't met yet, else a tool), its worked example, and asks what it prints before the editor unlocks. Your answer is compared to the card's verified output, ignoring spacing and quote style. You can skip it.
- *Spaced review.* A solved problem comes back 1 day later, then 3, 7, 14, 30 and 60 days, in **review** mode: a blank editor, examples taken from other hidden test cases each day, and hints, the explanation and the editorial held back. It is the same problem with different numbers, not a new one. Passing without opening any help earns **+25 XP**, marks the problem **Mastered** and lengthens the gap; opening help makes it practice and brings it back tomorrow. Reviews show on the Problems page, the Review page (and its badge) and the Today plan. Problems solved before reviews existed join the queue.
- *Hint ladder.* The Hints tab opens one rung at a time: a nudge, then the idea behind it (the second hint and the big-idea card), then part of the code (the first ~40% of a reference solution). Hints never block you; a first solve with no help at all (no rung, no explanation, no mistakes or pattern guide, no editorial) earns a **clean-solve bonus** of half the problem's XP.
- *Debug challenges.* `tools/build_debug.mjs` plants one bug at a time in each reference solution (a flipped comparison, an off-by-one, and/or swapped, a wrong starting value, min for max…) and runs every candidate through the site's own judge harnesses against the full tests, keeping the subtlest one that still runs and gets a wrong answer: 261 challenges for 136 problems in `data/debug.json` (about 4 minutes; rerun it after changing a solution). `tools/check_debug.cjs` re-checks every one in the browser judge, Pyodide included. A challenge unlocks once its problem is solved, so it never gives the answer away; clues go from where to look to the exact line; a fix earns **+20 XP**.
- *Focus sessions* (`session.js`). Start 50 minutes from the Today page or the menu; a timer stays in the corner across pages and reloads. At 50 minutes a break prompt shows a recap so far, with a 10-minute break, 10 more minutes, or end. Ending shows the full recap: practice measured, XP, problems solved and mastered, reviews passed, bugs fixed, lessons and steps, new concepts learned, and what's due tomorrow.
- *Mastery levels.* **Your concepts** (in the menu) shows all 58 concept cards: **Learned** (you did its warm-up), **Practiced** (you solved a problem that uses it), **Mastered** (two different problems that use it re-solved from memory, or its only one). Open a concept for its card and every problem that uses it, with each one's status.

**Explain it simply.** `tools/problem_concepts.py` holds 58 concept cards: 37 building blocks (loops, `len`, slicing, `split`, dictionaries, sets, `%`, `//`, heaps…) and 21 patterns (two pointers, sliding window, BFS, dynamic programming…). Each has a kid-level analogy, a fuller explanation, a Python and a JavaScript example with its exact output, and a common mistake. `tools/build_concepts.py` runs every example and fails if its output differs. It then picks each problem's cards from its reference solutions and tags, and writes `data/concepts.json`; `build_problems.py` runs it automatically. The panel's "in plain words" part is worked out from each problem's parameters and first example.

**Starting code.** Most Python and JavaScript courses build one program, step by step. When a course is built, `tools/trim_context.py` gives each step only the earlier lines its new code and checks depend on, using a liveness pass over the previous program. So step 9 of *Python from Zero* starts with the five lines that compute `average`, not the 25-line program so far. Steps that edit earlier code, and those listed in `KEEP_FULL`, start from the whole program. On the page, carried-over lines are dimmed until edited, with a one-line note above the editor. Build & Learn projects keep the whole app at every step. `check_bootcamp.mjs` proves every step: its solution passes and its starter fails.

**Bootcamp and project steps.** Each step is `{id, title, body, task, solution, tests}` plus optional `example`, `starter`, `hint`, `ref` and `concept`. On the page, the **Concept** panel comes first and the task follows. The panel shows `concept` if the step has one (a list of paragraphs or a single string, with the same inline Markdown as `body`), otherwise `body`, then the `example`. Every step builder takes it, for example `py("p9", "True or False", body, task, code, tests, concept=["A comparison asks a yes-or-no question…"])`; in projects pass `concept=[...]` to `step()`.

Core curriculum content follows `tools/SCHEMA.md`. Each lesson's videos are listed in `tools/lesson_videos.tsv`, its like-you're-five **Simply put** explanation in `tools/lesson_simple.tsv` (Bootcamp steps have theirs in `tools/bootcamp_simple.tsv`, merged by `build_bootcamp.py`, which fails if a step lacks one) (one line per lesson; `validate.py` requires one for every lesson), and its why/terms/mistakes/takeaways live in `tools/lesson_extra/sN.py`; edit those, then run `merge_lessons.py`. Projects and problems work the same way: `tools/project_videos.tsv`, `tools/project_extra.py`, `tools/problem_videos.tsv` (one video per pattern) and `tools/problem_extra.py`, merged by `merge_extras.py`; `build_projects.py` and `build_problems.py` apply them too, so a rebuild keeps them. Videos load only when played, from youtube-nocookie.com.

## Third-party code

- [Pyodide](https://github.com/pyodide/pyodide) 0.26.4, Mozilla Public License 2.0. Files in `pyodide/` are unmodified, apart from the base64 encoding of the standard library zip.
- [sql.js](https://github.com/sql-js/sql.js) 1.10.3, MIT License.
- [CodeMirror 5](https://codemirror.net/5/) 5.65.16, MIT License, loaded from cdnjs; its base CSS is inlined in `index.html`.
- Fonts: the system font (San Francisco on Apple devices), with Inter and JetBrains Mono from Google Fonts (SIL Open Font License) everywhere else.

## Usage stats and Insights

`analytics.js` counts how the site is used, first-party and anonymously, so decisions can follow what helps people learn.
Each browser gets a random 16-character id. For each day it's used, one small Firestore document `stats/{day}/v/{id}` records
which key moments happened (visited, ran code, passed a step, finished a lesson, solved a problem, did a review, warm-up,
puzzle, debug fix, focus session, AI build, signed in), how many pages were opened, phone or computer, and the day the
browser was first seen. No name, email, account id, IP address or cookie, and nothing is sent when the browser has Do Not
Track or Global Privacy Control on, or the visitor turns stats off on their profile. Most moments are worked out from saved
progress (a newly passed step), so new features are counted without their own hooks; running code, signing in, focus
sessions, puzzles and AI builds call `Stats.mark()`.

**Insights** (`#/insights`, owners only) shows visitors per day (new and returning), what new visitors get to (ran code,
passed a step or solved a problem, came back), next-day and one-week return rates, features used, phone share and pages per
visit, for the last 7, 28 or 90 days. To become an owner: Firebase console → Firestore → Data → collection `config`,
document `admins`, field `uids` (array) with your account id (the Insights page shows it), and publish the current
`firestore.rules`. The rules let anyone write only their own day's document with exactly those fields, and only owners read.

## Tests

Every pull request and every push to `main` runs the **Tests** workflow (`.github/workflows/ci.yml`); GitHub Pages only deploys a `main` commit after it passes.

| Command | What it checks |
|---|---|
| `npm ci` then `npm test` | Playwright browser tests in `tests/`: every page renders without errors on desktop and phone (and nothing scrolls sideways), navigation during loading, Explain, warm-ups, the hint ladder and clean-solve bonus, reviews and mastery, debug challenges, the Today page, bootcamp focus, followed paths, focus sessions, the leaderboard with practice time and Analytics, and Build anything (stub server). Offline: CodeMirror comes from `node_modules`, Firebase is replaced by a fake account. |
| `npm run check:data` | Lesson files, every problem's reference solutions and starters through the judge, Python/JS bootcamp steps, and that every concept example still prints what its card says. |
| `npm run check:browser` | Every web and SQL step, and all 261 debug challenges, in the real in-browser judge (with `npm run serve` running). |
| `cd tools/rules && npm ci && npm test` | `firestore.rules` against the emulator (needs Java). |

