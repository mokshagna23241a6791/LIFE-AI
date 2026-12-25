# LIFE AI — Development Edition v0.3.0
 Open the public browser edition at https://life-ai-personal-planner.featheryheron512.chatgpt.site/

## Mobile and desktop browser edition

Open the hosted LIFE AI page in Chrome or Safari. No sign-in is needed to start. For an optional encrypted profile choose Sign in, then Create a local account. Use 3–24 letters, digits, hyphens or underscores and a unique 12–128 character demo passphrase. Reload locks the profile. Stay on the same browser, device and URL. No server account, sync or password recovery. Clearing site data removes profiles. Guest data and exported JSON are unencrypted. Never use sensitive data.

Run `node scripts/portable.mjs` to build dist/index.html. It embeds fonts, styles, workflow functions and device profile storage. Serve with `python -m http.server 8000 --bind 127.0.0.1 --directory dist` or use a secure HTTPS host. File previews in Google Drive may show code or block scripts. Download the HTML for offline use where supported. Test with `python tests/portable.py`. The original Node server edition below remains separate.
## Current release • v0.3

Run with Node 24 LTS. Use `npm ci --ignore-scripts`, `npm start` then open http://127.0.0.1:3000. No external account or service required.

Choose **Sign in → Create a local account** with a fictional username and a unique demo passphrase of 12–128 characters. No email or Google connection. Each account has its own saved plans. Guest plans stay in browser storage and remain available to anyone using that browser. Guest plans do not automatically migrate. Use Settings to export or clear plans. Sign out before leaving a shared device.

Server data lives in private-data/accounts.sqlite. Keep the directory private and outside Git. Passwords use salted scrypt. Plan text is unencrypted on disk. Sessions expire after eight hours or server restart. No password recovery or account deletion interface yet. Cloud workspace storage is not a permanent backup. Use synthetic examples only.

For verification run `npm run build`, `npm test`, and `python tests/browser_smoke.py` with Python Playwright and Chromium installed. These use disposable databases. The build checks syntax and assets. No transpilation required. Keep the server local or behind the owner-only preview. A public launch needs security review, hardened rate limiting, recovery, data controls and durable storage.

**A runnable local-first prototype for converting problems into trackable objectives.** Working name and first commercial vertical remain provisional. This is not a deployed commercial service or a ChatGPT-equivalent foundation model.

## Run the full application

Requirements: Node.js 22.13 or later (tested on Node 24.22.3); a current browser. No package dependencies or API key are required for local mode.

```sh
npm ci --ignore-scripts
npm start
```

Open **http://127.0.0.1:3000** in your browser on the same computer. The server deliberately binds to loopback only. `npm run dev` enables restart-on-edit. Set `PORT` if 3000 is occupied. Stop using Ctrl+C.

### What works in local mode
- Five responsive screens: overview, planner, objectives, exact decision tools, settings.
- Seven specialised planning templates and a general template. These are deterministic, not live AI-generated recommendations.
- A backend JSON API with validation, error handling, request size limits and security headers.
- Save objectives in browser localStorage, track individual steps and aggregate completion; filter, export and delete saved objectives.
- Integer-paise monthly budget calculation on the server.
- Dark/light themes, CSS motion, reduced-motion support, original SVG logo and icons. No remote fonts or imagery.

Use synthetic/non-sensitive information. This is a single-user, same-device prototype, without login, cloud database, user isolation, external source verification, autonomous actions or production security certification.

## Optional live AI adapter (not enabled or verified with a real provider)

`src/provider.mjs` implements a server-side OpenAI Responses API adapter. Local mode stays the default. To consider activating, first approve a budget, check provider privacy terms and pricing, set a project-level provider spend limit, and confirm a supported structured-output model. Never place credentials in the browser or Git. Then use environment variables in your local terminal or a protected environment file loaded with `node --env-file=.env server.mjs` (Node 22+). See `.env.example` for variable names. Live requests require the explicit UI checkbox. Default quota is 10 calls per server process; max 100 and 1,400 output tokens per call. This is **not a monetary cap**, resets on restart, and does not control provider-side retention or external charges. No real credentials or external API calls were used in this build. Mocked integration test only.

Provider documentation: https://platform.openai.com/docs/api-reference/responses and https://platform.openai.com/pricing/.

## Verification

```sh
npm run build  # Node syntax and static asset checks; no bundling required
npm test       # Node built-in unit and HTTP integration tests
```

Optional browser test: install Python Playwright and a supported Chromium locally, then run `python tests/browser_smoke.py`; set `CHROMIUM_PATH` to your browser executable where needed. Screenshots default to `artifacts/`. CP-005 baseline passed on Chromium 156 at 360, 390, 1280 and 1440 CSS pixels. See docs/VERIFICATION.md for coverage and limitations.

## Structure

- `public/`: semantic HTML, CSS design system, browser interactions, original SVG mark.
- `server.mjs`: local HTTP server, static routing, validation/error boundaries.
- `src/workflow.mjs`: deterministic planner and exact budget logic.
- `src/provider.mjs`: optional provider adapter and output validation.
- `tests/`: backend/unit tests and browser smoke suite.
- `AGENTS.md`, `TASKS.md`, `PROGRESS.md`, `HANDOVER.md`: continuity across AI sessions.
- `docs/`: research, operations, technical verification and acquisition-readiness checklist.

## Continue in Codex

Use `START_CODEX.md`; read the current handover first. Do not recreate the existing code. Initialise a private Git repository only after reviewing files; no remote was created. Preserve existing work and record checkpoints. No paid services, real customer data or public deployment without explicit approval.
