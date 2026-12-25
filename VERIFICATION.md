# CP-005 • 2026-12-24 • Current verification

Node 24.22.3, npm 11.19.1, Python 3.12.14 and Chromium 156 on Linux. Local synthetic fixtures only.

- R1 and R5 passed. Reviewed 11 screenshots from 360, 390, 1280 and 1440 CSS pixel runs. Keyboard focus, drawer Escape, layout width, template disclosure and result focus checked.
- R2–R4 passed. Empty, whitespace, 2,001 and padded 2,000 input, local deterministic response, duplicate submit, HTTP failure, network failure, retry, edit invalidation and new objective after save.
- R6 passed for the CP-001 JavaScript stack. npm ci --ignore-scripts, npm run build (6 syntax and 3 asset checks), npm test (13/13), python tests/browser_smoke.py (pass). Includes persistence, progress, export, delete, budget and theme. No standalone lint or TypeScript scripts. No accessibility certification or cross-browser claim.

## Historical evidence

# Verification receipt — 2026-12-24 / CP-001

Environment: Node.js v22.16.0, npm 10.9.2, Python 3.13.5. The application runs on a loopback HTTP server. No third-party npm dependency or external API call.

| Check | Result |
|---|---|
| `npm install --package-lock-only --ignore-scripts --offline` | PASS, lockfile generated |
| `npm run build` | PASS, six JavaScript syntax checks, three nonempty static assets |
| `npm test` | PASS, 13/13 Node tests, 0 failed |
| Static HTML/CSS consistency | PASS, unique IDs, literal JS ID references present, label targets present, CSS top-level parser found no errors |
| `python tests/browser_smoke.py` | BLOCKED: `net::ERR_BLOCKED_BY_ADMINISTRATOR` at first localhost navigation. No desktop/mobile UI interaction or screenshot verified. |
| Actual model call | NOT RUN, disabled by default; adapter tested with mock fetch only |
| Cloud deployment / multi-user authentication / security audit | NOT RUN / not implemented |

The Node build script is a syntax/asset check, not a TypeScript compiler or linter. No visual acceptance, accessibility certification, real AI quality claim, or acquisition readiness can be inferred from the above. Run local browser suite and inspect all screens before marking F01 complete.

## CP-008 • v0.3
npm ci --ignore-scripts passed. npm run build checked seven scripts and three assets. npm test passed 14/14. python tests/browser_smoke.py passed in Chromium at 360, 390, 1280 and 1440 including the mobile account lifecycle. Reviewed screenshots. Owner-only port 3000 listener verified on non-loopback and local preview API checked with expected origin. External authenticated browser path unverified. No independent accessibility certification or production review.

CP-012 • Public static browser edition returned HTTP 200 without credentials and matched dist/index.html. No private workspace data deployed. Direct file navigation blocked by managed browser policy. Offline testing used localhost HTML fulfillment.
