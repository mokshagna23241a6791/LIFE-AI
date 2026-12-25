# Quality assurance and AI evaluation

## Foundation verification
Run npm ci --ignore-scripts, npm run build, npm test and python tests/browser_smoke.py. See README.md for prerequisites. Earlier checkpoint results below are historical.

| Check | Expected result |
|---|---|
| Valid trimmed input | Structured mock response and visible demo label |
| Empty, whitespace, >2,000 chars, wrong type | Validation error; no workflow call |
| Invalid JSON and oversized request | Controlled client error; no internal details |
| Simulated service error | Safe retryable UI message; no secret/log exposure |
| Double submission | At most one in-flight preview for the interaction |
| Network failure | Recoverable state, input preserved |
| Mobile 360px / desktop 1280px | Readable without horizontal overflow |
| Keyboard and labels | Input, submit, result/error reachable and understandable |
| No outbound AI requests | Mock workflow only, no credentials required |

## Vertical evaluation before beta
Create a frozen, permissioned or synthetic set of representative tasks with expected results and documented ambiguity. Run the same tasks with LIFE AI, general assistants and relevant specialist apps, including human/manual baseline. Keep prompts, settings, versions, timing and evidence consistent where feasible. Use blind review where possible. Report denominators and uncertainty, not invented accuracy percentages.

Metrics: end-to-end success (predefined rubric), critical error rate, time to completed objective, user effort, cost per successful task, repeated usage, and paid-conversion signal. For factual outputs measure supported claims and appropriate abstention. For workflow execution, verify actual state rather than prose. Track subgroup/language differences where sample supports it.

Proposed pilot gate: at least 30 representative benchmark cases; no known critical safety/privacy failures; improvement in a primary metric compared with chosen baseline without unacceptable regression elsewhere. A small pilot cannot prove general reliability. Set exact thresholds for the selected vertical before evaluating.

## Security regression cases (before real data)
Cross-user access attempts, unauthorised writes, prompt injection via uploaded/retrieved text, malformed model output, rate limits, credential leakage, provider failure, deletion/export behaviour, repeated action idempotency, cost-cap enforcement. Verify refusal or safe fallback for out-of-scope tasks.

## Release gate
All acceptance criteria pass; no unresolved S0/S1; reviewed permissions and dependencies; rollback tested; consent/privacy notices appropriate to actual data flows; costs monitored; incident contact assigned. Record reviewer and evidence. Independent review is recommended for public launch.

## CP-001 actual results
- `npm run build`: PASS (Node syntax checks, nonempty static assets). No compilation, framework lint or TS typechecking used in this stack.
- `npm test`: PASS (13 tests). Deterministic plans, invalid data, integer paise, HTTP headers, invalid payloads, request bounds, disabled live provider, mocked schema/quota, cross-origin and static allowlist.
- `python tests/browser_smoke.py`: BLOCKED on first Chromium navigation (`net::ERR_BLOCKED_BY_ADMINISTRATOR`). No interaction or screenshot pass claimed. Run locally to verify mobile menu, planner, persistence, budget, theme and deletion; additionally review export, keyboard navigation, reduced motion and WCAG contrast.
- No real OpenAI call, production load test, vulnerability assessment, or legal/compliance certification performed.

CP-002 • Original v0.2 verified. npm ci --ignore-scripts and npm run build passed. Sandbox npm test stalled, stopped it and reran with loopback permissions. 13/13 passed. python tests/browser_smoke.py passed. Reviewed seven screenshots at 1440 and 390. No code edits yet. Next — Correct unnamed mobile action, stale plan, validation and retry in public/ and extend browser checks.

CP-003 • public/app.js, index.html and styles.css updated for validation, revision tracking, focus, safe retries and mobile sizing. npm run build passed (6 scripts, 3 assets). Extended tests/browser_smoke.py pending execution. Next — Run npm test and python tests/browser_smoke.py then review new screenshots.

CP-004 • npm test 13/13 and python tests/browser_smoke.py passed including keyboard, duplicate suppression, HTTP and network retry, export and 360/1280 layout. Screenshots reviewed. Sticky header captured mid-page after focus in full-page planner images. Next — Reset scroll before screenshots and verify all final captures.

CP-005 • F01 DONE. npm ci --ignore-scripts, npm run build, npm test (13/13) and python tests/browser_smoke.py passed. Reviewed 11 final screenshots. Final changes include public/app.js save reset, tests/server.test.mjs listen handling and tests/browser_smoke.py capture and reset checks. No whitespace issues in public or tests versus supplied ZIP. Updated TASKS, PLANS, PROGRESS, HANDOVER, TESTING, README, BUGS, DECISIONS, CHANGELOG and docs/VERIFICATION.md. Chromium only. No separate lint or TypeScript scripts in v0.2. Next — Stop after F01. Founder discovery R01 and R02 precedes R03 and F02.

## CP-006 • V03 • 2026-12-24T16:11:59Z • main • prior 4ad994d
Server, src/accounts.mjs, server tests, font licenses and media added. npm run build and npm test passed 14/14.
Next — Connect accounts and verify browser layouts.

## CP-007 • V03 • 2026-12-24T16:12:55Z • main • prior 924b1e6
Updated public interface, package version and browser smoke. npm ci --ignore-scripts, npm run build, npm test 14/14 and python tests/browser_smoke.py passed including sign-in, account persistence, logout and isolation.
Next — Verify deployment and finalize release.

## CP-008 • V03 • 2026-12-24T16:14:17Z • main • prior 5bbfbd7
V03 code verified. Final server origin support, mobile typography, session handling and docs. Build passed, Node 14/14 and Chromium smoke passed. Private preview started. GitHub creation denied.
Next — Check for an accessible empty private life-ai repository before pushing main. Do not use unrelated repositories.

## CP-009 • UI04 • 2026-12-24T16:17:53Z • main • prior 0beb5d0
UI04 public HTML, CSS, mark, Unbounded font and license. npm run build, npm test (14/14), python tests/browser_smoke.py passed.
Next — Adjust letter spacing after screenshot review, then rerun tests.

## CP-010 • UI04 • 2026-12-24T16:18:38Z • main • prior 78ef2ac
UI04 DONE. Refined CSS spacing and account backgrounds, updated sources. Build passed, Node 14/14 and Chromium smoke passed at 360, 390, 1280 and 1440. Verified preview CSS and font hash.
Next — Review private preview. GitHub upload remains blocked by repository creation permissions.

## CP-011 • ACCESS • 2026-12-24T16:27:23Z • main • prior 2fc15a4
Added public/app.js portable support, scripts/portable.mjs, src/browser-profile.js and tests/portable.py. npm run build passed, npm test 14/14, python tests/browser_smoke.py and python tests/portable.py passed. Direct file URL denied by managed Chromium, offline tests used local route fulfillment.
Next — Deliver public device-only edition and private archives.

## CP-012 • ACCESS • 2026-12-24T16:29:46Z • main • prior 262b8d8
Public device edition https://life-ai-personal-planner.featheryheron512.chatgpt.site/ verified without login. Live Chromium guest planning, registration, saving, logout and login passed at 360 and 1280. Added reader generator, documentation and release notes.
Next — Use public URL. Keep source archives in private Drive. GitHub creation permissions still unavailable.
