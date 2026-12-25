# Product requirements — v0.1

Status: foundation proposed for immediate local development; vertical and commercial scope pending founder approval.

## F01 neutral foundation (first coding task)

| ID | Requirement | Acceptance evidence |
|---|---|---|
| F01-R1 | Responsive web shell with working name LIFE AI and clear demo disclosure | Opens locally at mobile and desktop widths without horizontal overflow; keyboard navigation works |
| F01-R2 | User enters a problem description (1–2,000 trimmed characters) | Empty, whitespace and overlong input rejected with accessible feedback; valid input accepted |
| F01-R3 | Run a mock workflow through a server-side interface | Deterministic structured output: interpreted objective, proposed next steps, limitations, demo flag; no external API requests |
| F01-R4 | Handle pending, success and error states | Loading indicator; duplicate submission prevented while pending; retry offered after recoverable failure; error does not expose internals |
| F01-R5 | Present result as a readable plan, not a fabricated claim of completion | No unsupported source citations; no actual actions performed; explicit mock label |
| F01-R6 | Provide local setup and repeatable verification | README contains actual commands; lint, typecheck, tests and build pass; no secrets in tracked files |

F01 uses synthetic inputs only, does not persist data, and is not a public service. A sample input may be “I want to compare ways to organise my study week.” Mock output must be labelled illustrative; it is not a real AI-generated personalised recommendation.

## F02–F04 candidates (not authorised by F01)
- Provider adapter and one optional server-side integration with explicit cost cap and approval; fake adapter remains available for tests.
- User authentication and isolated persistent objectives only once validated data needs justify them.
- Consent, data controls, error/audit instrumentation and deletion workflows before any real personal data enters the system.

## Vertical MVP requirements (decide after research)
One user persona; one recurring job-to-be-done; one complete supported workflow; measurable success; clearly identified external dependencies; no more than one vertical initially. Document inputs, outputs, failure states, alternatives, permissions, pricing hypothesis and measurable comparison to competing products before implementation.

Candidate hypotheses:
- Career: assess one practical task for one role using a validated rubric; avoid implying employer recognition without evidence.
- Consumer: help organise one type of refund/warranty case using verified sources and user-controlled drafts; no guaranteed legal outcome.
- Business: help one merchant type interpret anonymised sales/cost data; calculate financial figures deterministically.
- Food/fashion: provide a bounded inventory-based recommendation; avoid guaranteed fit, health or savings claims.

## User experience / quality
Readable text, explicit demo and uncertainty labels, simple guided flows, accessible keyboard interaction, clear error recovery, no deceptive defaults, no unsolicited spending or account access. Initial reference viewport widths: 360 and 1280 CSS pixels. Aim for WCAG 2.2 AA; verify with manual and automated checks before release, not by assertion.

## Out of scope until approved
Native apps, model training, banking integrations, payment processing, legal or clinical decision automation, multi-agent autonomous actions, public deployment, user analytics tracking and ingestion of sensitive records.

## v0.2 implementation note
The founder requested source implementation and premium UI. This version adds seven template entry points, five screens, optional local objective persistence with export/deletion, deterministic budget tool, theme/motion and a disabled provider adapter. It uses vanilla JavaScript and Node rather than the provisional Next.js stack. This does not approve a commercial vertical, multi-user data handling, external API spend, or production release. F01 browser acceptance is pending because the browser environment blocked localhost; do not mark F01 DONE until local visual/interaction checks pass. No production-grade claims are made.
