# Decision register

Status labels: PROPOSED, APPROVED, REJECTED, SUPERSEDED. An assistant proposal is not founder approval. Record rationale and alternatives for material changes.

| ID | Status | Decision | Rationale / alternative |
|---|---|---|---|
| ADR-001 | PROPOSED | LIFE AI working name | Neutral umbrella; brand/name/trademark check deferred |
| ADR-002 | PROPOSED | Single Next.js/TypeScript web foundation, mock provider | Reversible low-cost start; native apps and separate Python service deferred |
| ADR-003 | PROPOSED | Private Git repository and durable checkpoint docs | Prevent dependence on one model/session; no remote created yet |
| ADR-004 | PROPOSED | First vertical selected through interviews and baseline tests | Avoid assuming market gap; no module approved |
| ADR-005 | PROPOSED | No live provider, sensitive data or paid service in F01 | Minimise cost/privacy risk; mock enables repeatable tests |
| ADR-006 | PROPOSED | Google account storage for non-sensitive permitted backups only | Founder reports 5 TB; not verified, not production DB |

Founder instruction to prepare documents is recorded; launching F01 with the supplied prompt authorises that task only. It does not approve later spending or a commercial product vertical.

## Record new decisions
ID, date, status, owner/approval, context, options, chosen option, reasoning, risks, effect on scope, review trigger. Amend or supersede rather than silently erase.

## CP-001 / 2026-12-24 — implementation decisions
- D004: Use zero-dependency Node.js 22+ and browser modules for the runnable first prototype, instead of the provisional Next.js + TypeScript stack. Framework dependency not present; this version avoids a network install. Review migration only if scale/team needs warrant it.
- D005: Premium dark graphite / mint visual identity; responsive five-screen workspace, original SVG/CSS visuals, system font fallback, accessible contrast intended but not certified. Working brand remains provisional.
- D006: Explicit localStorage save/export/delete to demonstrate objective lifecycle; only synthetic inputs, no authentication, no cloud sync. An opt-in provider adapter is implemented but disabled and unverified against real API; no billing enabled. A process quota is not a monetary cap.
- D007: Seven template spaces are navigation/demo entry points, not validated products. First vertical decision remains open.

## D008 • F01 continuation • 2026-12-24
Preserve D004–D007. Keep the app dependency-free. Invalidate previews on edits and reset the planner only after successful local save. Use short local errors and explicit retry. No changes to the provider or server contract. Revisit after R03.

## V03 • D009
Use Node SQLite for accounts, memory sessions and localStorage for guests. Review isolation, TLS, storage durability, recovery and retention before public access. No Google login, live provider, spending or public launch. Use an owner-only Cloud preview.

D010 • UI04 supersedes the photographic design in V03. Reference-inspired original CSS backgrounds and Unbounded, no external asset requests.

D011 • Publish only dist/index.html for public browser access with explicit user approval. Keep the full repository and Git history private. No backend data transfer. Device profiles use PBKDF2 and AES-GCM with an in-memory key.
