# Living execution plan

For every multi-step task, maintain a self-contained plan: purpose, current state, dependencies, file boundaries, steps, acceptance evidence, progress, risks and recovery. Update it as work changes. Tasks and actual Git/test state are authoritative; never treat planned work as implemented.

## F01 — Local mock-powered foundation

**Purpose:** demonstrate a reliable development and handover loop with a simple usable workflow, without making a final product selection.

**Starting state:** documentation only; no app, repository history, dependencies or tests verified.

**Execution steps:**
1. Inspect workspace and prerequisites. Verify current supported framework versions; choose one package manager. Record exact Node/package manager versions and dependencies. If package installation is blocked, stop with the actual blocker.
2. Create minimal Next.js/TypeScript shell without overwriting docs; local responsive screen, input form and honest demo disclosure.
3. Implement input validation, mock service and preview API with bounded input and structured output. No external calls. Handle failure and duplicate submissions.
4. Add tests for valid/invalid inputs, deterministic mock output and API error handling; add UI smoke check for loading, successful result and accessible errors. Choose simple test tools that fit the actual stack.
5. Run the scripts recorded in README for lint, type checking, unit tests, smoke checks and production build. Inspect git diff; document exact results.
6. Update checkpoint, handover, decision log and task status. Commit only if authorised; stop after F01 and report remaining research gate.

**Recovery:** use AGENTS.md and START_CODEX.md. Checkpoint after steps 1–6; record partially edited files and failing commands. Do not continue to unapproved integrations.

**Acceptance:** F01-R1–R6 in REQUIREMENTS.md. Verified for the applicable v0.2 stack. If any criterion cannot be verified, F01 remains incomplete and the reason is recorded.

**Progress:** CP-005 complete under the v0.2 architecture.

## CP-001 continuation • F01
Keep Node, browser modules and graphite/mint identity. Verify the supplied baseline, refine public/ and extend tests/browser_smoke.py for validation, recovery, keyboard and narrow screens. Require passing build, Node suite, browser flows and screenshot inspection. Recover from HANDOVER.md. Leave integrations off.

CP-002 • Original v0.2 verified. npm ci --ignore-scripts and npm run build passed. Sandbox npm test stalled, stopped it and reran with loopback permissions. 13/13 passed. python tests/browser_smoke.py passed. Reviewed seven screenshots at 1440 and 390. No code edits yet. Next — Correct unnamed mobile action, stale plan, validation and retry in public/ and extend browser checks.

CP-003 • public/app.js, index.html and styles.css updated for validation, revision tracking, focus, safe retries and mobile sizing. npm run build passed (6 scripts, 3 assets). Extended tests/browser_smoke.py pending execution. Next — Run npm test and python tests/browser_smoke.py then review new screenshots.

CP-004 • npm test 13/13 and python tests/browser_smoke.py passed including keyboard, duplicate suppression, HTTP and network retry, export and 360/1280 layout. Screenshots reviewed. Sticky header captured mid-page after focus in full-page planner images. Next — Reset scroll before screenshots and verify all final captures.

CP-005 • F01 DONE. npm ci --ignore-scripts, npm run build, npm test (13/13) and python tests/browser_smoke.py passed. Reviewed 11 final screenshots. Final changes include public/app.js save reset, tests/server.test.mjs listen handling and tests/browser_smoke.py capture and reset checks. No whitespace issues in public or tests versus supplied ZIP. Updated TASKS, PLANS, PROGRESS, HANDOVER, TESTING, README, BUGS, DECISIONS, CHANGELOG and docs/VERIFICATION.md. Chromium only. No separate lint or TypeScript scripts in v0.2. Next — Stop after F01. Founder discovery R01 and R02 precedes R03 and F02.
V03 • Preserve CP-005, verify auth and UI independently, run full tests, review private release and record access blockers.

## CP-006 • V03 • 2026-12-24T16:11:59Z • main • prior 4ad994d
Server, src/accounts.mjs, server tests, font licenses and media added. npm run build and npm test passed 14/14.
Next — Connect accounts and verify browser layouts.

## CP-007 • V03 • 2026-12-24T16:12:55Z • main • prior 924b1e6
Updated public interface, package version and browser smoke. npm ci --ignore-scripts, npm run build, npm test 14/14 and python tests/browser_smoke.py passed including sign-in, account persistence, logout and isolation.
Next — Verify deployment and finalize release.

## CP-008 • V03 • 2026-12-24T16:14:17Z • main • prior 5bbfbd7
V03 code verified. Final server origin support, mobile typography, session handling and docs. Build passed, Node 14/14 and Chromium smoke passed. Private preview started. GitHub creation denied.
Next — Check for an accessible empty private life-ai repository before pushing main. Do not use unrelated repositories.
UI04 • Preserve CP-008 logic. Replace photos with original CSS artwork, bundle licensed display type, verify browser captures, build and tests.

## CP-009 • UI04 • 2026-12-24T16:17:53Z • main • prior 0beb5d0
UI04 public HTML, CSS, mark, Unbounded font and license. npm run build, npm test (14/14), python tests/browser_smoke.py passed.
Next — Adjust letter spacing after screenshot review, then rerun tests.

## CP-010 • UI04 • 2026-12-24T16:18:38Z • main • prior 78ef2ac
UI04 DONE. Refined CSS spacing and account backgrounds, updated sources. Build passed, Node 14/14 and Chromium smoke passed at 360, 390, 1280 and 1440. Verified preview CSS and font hash.
Next — Review private preview. GitHub upload remains blocked by repository creation permissions.
ACCESS • Keep Node edition. Generate self-contained browser edition with local profiles. Verify mobile workflows, private source and Git archive. No database or credentials in artifacts.

## CP-011 • ACCESS • 2026-12-24T16:27:23Z • main • prior 2fc15a4
Added public/app.js portable support, scripts/portable.mjs, src/browser-profile.js and tests/portable.py. npm run build passed, npm test 14/14, python tests/browser_smoke.py and python tests/portable.py passed. Direct file URL denied by managed Chromium, offline tests used local route fulfillment.
Next — Deliver public device-only edition and private archives.

## CP-012 • ACCESS • 2026-12-24T16:29:46Z • main • prior 262b8d8
Public device edition https://life-ai-personal-planner.featheryheron512.chatgpt.site/ verified without login. Live Chromium guest planning, registration, saving, logout and login passed at 360 and 1280. Added reader generator, documentation and release notes.
Next — Use public URL. Keep source archives in private Drive. GitHub creation permissions still unavailable.
