# Architecture — proposed, subject to validation

## Starting stack
Use a single responsive Next.js + TypeScript application, with its server-side routes/services. This minimises operational complexity versus maintaining separate frontend/mobile/Python services on day one. Codex must verify supported compatible versions before installing and record them in the lockfile and decision register. No database is needed for F01. PostgreSQL (potentially Supabase) is a later candidate. GitHub is proposed for private version control; Vercel or equivalent hosting is deferred. Python is optional for a future justified analytics workload.

## Logical flow
```
Browser -> validated API route -> workflow service -> provider interface
                                         |              |-- Mock (F01)
                                         |              `-- Approved AI (later)
                                         `-> result validation -> UI
Later: authenticated context store / verified retrieval / domain rules / action approval
```

Keep the domain service separate from framework components. Suggested structure (create only what F01 needs): `app/`, `src/domain/`, `src/server/`, `tests/`. Use a single lockfile and reproducible scripts. Server-side provider code must never be imported into client bundles.

## First contract (proposed)
`POST /api/workflow/preview` with JSON `{ "problem": "..." }`. Reject malformed payload, missing/blank/overlong text and unexpected field types with HTTP 400. Enforce a small request size limit. Success response: `{ "objective": "...", "steps": ["..."], "limitations": ["..."], "demo": true }`. The mock response is explicitly illustrative and deterministic. Failure response: `{ "error": { "code": "WORKFLOW_FAILED", "message": "Please try again." } }`; no stack trace or raw provider error in response. For F01, keep all requests local and avoid logging problem text.

## Future boundaries (design, not implementation)
- Identity: verified session; derive user ID on server. Enforce ownership on every record query; database policies as defence in depth.
- Context: structured objectives, preferences and consent events; no unlimited chat transcript retention. Future schema uses opaque identifiers, ownership, timestamps, and deletion states.
- Model adapter: `generate(input, allowedContext, budget)` returns validated result and usage metadata. Model routing only after measurable cost/quality evidence. Model output has no direct database or tool authority.
- Retrieval: use curated source records with origin, date, license and evidence excerpt; label outdated or missing evidence. RAG is optional, not a guarantee of correctness.
- Actions: proposal -> user review -> scoped execution -> receipt -> status; idempotency keys and safe retry for external writes. No action tool in F01.
- Observability: redacted error codes, latency, model usage and correlation ID; don't log raw personal input by default.

## Reliability and portability
Set bounded timeouts, input limits, output schema checks, retry only transient safe failures, and degrade gracefully. Deterministic calculations for money/dates and critical rules. Introduce background jobs only for workflows requiring asynchronous execution. Do not add microservices, multiple providers, vector search or native apps before need is demonstrated.

## Implementation v0.2.0 — supersedes the provisional stack for this milestone
Node.js 22+ built-in HTTP server and browser ES modules, HTML/CSS. No third-party packages. This preserves the domain/provider boundaries while avoiding unavailable framework dependencies. A future migration to Next.js/TypeScript is optional and requires evidence, not a rewrite by default. Localhost-only server; browser storage is opt-in and single-device, not a production database. `POST /api/workflow/preview` accepts problem, domain and optional local/live mode; `POST /api/budget` uses decimal-string amounts and exact integer paise; `GET /api/status` exposes availability/version only. The provider adapter is present but disabled unless explicitly enabled and configured. No real calls or deployment were made. No real domain validation or external retrieval exists yet.

## V03 supersedes v0.2 storage
Guests retain browser storage. Account saves require same-origin JSON and server-derived session identity. SQLite uses revision checks. Credentials use scrypt and opaque session cookies. See README for limits.
