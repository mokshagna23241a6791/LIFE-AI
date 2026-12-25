# Task register

Statuses: READY, IN_PROGRESS, BLOCKED, DONE, DEFERRED. DONE means actual acceptance evidence exists. Only F01 is the intended first coding task after the founder launches the prompt; research R01–R03 may proceed separately. No paid services or external deployment are authorised.

| ID | Task | Owner | Status | Depends on | Completion evidence |
|---|---|---|---|---|---|
| D01 | Prepare documentation starter | ChatGPT | DONE | — | Documents packaged, checked for presence |
| R01 | Interview target users from 3 candidate segments | Founder | READY | — | Anonymised interview notes and pain patterns |
| R02 | Run competitor baseline tests on actual workflows | Founder + AI assistance | READY | — | Comparable test records and evidence |
| R03 | Select first vertical | Founder | BLOCKED | R01, R02 | Approved decision in DECISIONS.md |
| F01 | Build local neutral mock-powered foundation | ChatGPT + Codex | DONE | D01 | CP-005 • see docs/VERIFICATION.md |
| F02 | Specify selected vertical MVP | Founder + AI assistance | BLOCKED | R03, F01 | Approved product brief and evaluation set |
| F03 | Implement selected end-to-end workflow | Codex | BLOCKED | F02 | Acceptance and comparative tests |
| F04 | Add real model integration where justified | Codex | BLOCKED | F02, approved budget | Provider validation and cost/quality checks |
| S01 | Review security/privacy and real data controls | Founder + reviewer | BLOCKED | F03, integration design | Verified controls; no unresolved release blockers |
| B01 | Private beta | Founder | BLOCKED | S01 | Consent, feedback, usage and outcome evidence |
| L01 | Commercial launch | Founder | DEFERRED | B01 | Approved economics, compliance and release checklist |

Update a task's status, evidence and next action as work proceeds. Never silently add scope to F01. For new tasks use a unique ID, owner, dependencies, acceptance criteria and status.

**CP-001:** Application code created; 13 Node tests and syntax/asset check passed. Remaining F01 acceptance: run `python tests/browser_smoke.py` locally, review screenshots, verify keyboard/mobile accessibility and fix failures. Live provider adapter remains opt-in, mocked only; no live activation authorized. F02 and release tasks remain blocked.

CP-002 • Original v0.2 verified. npm ci --ignore-scripts and npm run build passed. Sandbox npm test stalled, stopped it and reran with loopback permissions. 13/13 passed. python tests/browser_smoke.py passed. Reviewed seven screenshots at 1440 and 390. No code edits yet. Next — Correct unnamed mobile action, stale plan, validation and retry in public/ and extend browser checks.

CP-003 • public/app.js, index.html and styles.css updated for validation, revision tracking, focus, safe retries and mobile sizing. npm run build passed (6 scripts, 3 assets). Extended tests/browser_smoke.py pending execution. Next — Run npm test and python tests/browser_smoke.py then review new screenshots.

CP-004 • npm test 13/13 and python tests/browser_smoke.py passed including keyboard, duplicate suppression, HTTP and network retry, export and 360/1280 layout. Screenshots reviewed. Sticky header captured mid-page after focus in full-page planner images. Next — Reset scroll before screenshots and verify all final captures.

CP-005 • F01 DONE. npm ci --ignore-scripts, npm run build, npm test (13/13) and python tests/browser_smoke.py passed. Reviewed 11 final screenshots. Final changes include public/app.js save reset, tests/server.test.mjs listen handling and tests/browser_smoke.py capture and reset checks. No whitespace issues in public or tests versus supplied ZIP. Updated TASKS, PLANS, PROGRESS, HANDOVER, TESTING, README, BUGS, DECISIONS, CHANGELOG and docs/VERIFICATION.md. Chromium only. No separate lint or TypeScript scripts in v0.2. Next — Stop after F01. Founder discovery R01 and R02 precedes R03 and F02.
V03 implementation verified, GitHub upload BLOCKED — cinematic typography and motion, local account isolation, regression checks and private delivery.

## CP-006 • V03 • 2026-12-24T16:11:59Z • main • prior 4ad994d
Server, src/accounts.mjs, server tests, font licenses and media added. npm run build and npm test passed 14/14.
Next — Connect accounts and verify browser layouts.

## CP-007 • V03 • 2026-12-24T16:12:55Z • main • prior 924b1e6
Updated public interface, package version and browser smoke. npm ci --ignore-scripts, npm run build, npm test 14/14 and python tests/browser_smoke.py passed including sign-in, account persistence, logout and isolation.
Next — Verify deployment and finalize release.

## CP-008 • V03 • 2026-12-24T16:14:17Z • main • prior 5bbfbd7
V03 code verified. Final server origin support, mobile typography, session handling and docs. Build passed, Node 14/14 and Chromium smoke passed. Private preview started. GitHub creation denied.
Next — Check for an accessible empty private life-ai repository before pushing main. Do not use unrelated repositories.
UI04 DONE • Apply reference-inspired abstract lighting, wide display typography and verify responsive workflows.

## CP-009 • UI04 • 2026-12-24T16:17:53Z • main • prior 0beb5d0
UI04 public HTML, CSS, mark, Unbounded font and license. npm run build, npm test (14/14), python tests/browser_smoke.py passed.
Next — Adjust letter spacing after screenshot review, then rerun tests.

## CP-010 • UI04 • 2026-12-24T16:18:38Z • main • prior 78ef2ac
UI04 DONE. Refined CSS spacing and account backgrounds, updated sources. Build passed, Node 14/14 and Chromium smoke passed at 360, 390, 1280 and 1440. Verified preview CSS and font hash.
Next — Review private preview. GitHub upload remains blocked by repository creation permissions.
ACCESS DONE • portable browser build and private mobile source reader.

## CP-011 • ACCESS • 2026-12-24T16:27:23Z • main • prior 2fc15a4
Added public/app.js portable support, scripts/portable.mjs, src/browser-profile.js and tests/portable.py. npm run build passed, npm test 14/14, python tests/browser_smoke.py and python tests/portable.py passed. Direct file URL denied by managed Chromium, offline tests used local route fulfillment.
Next — Deliver public device-only edition and private archives.

## CP-012 • ACCESS • 2026-12-24T16:29:46Z • main • prior 262b8d8
Public device edition https://life-ai-personal-planner.featheryheron512.chatgpt.site/ verified without login. Live Chromium guest planning, registration, saving, logout and login passed at 360 and 1280. Added reader generator, documentation and release notes.
Next — Use public URL. Keep source archives in private Drive. GitHub creation permissions still unavailable.
