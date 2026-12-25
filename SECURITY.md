# Security, privacy and responsible AI

## Phase boundary
F01 is local, synthetic and mock-only. Do not collect real user data, deploy publicly, enable outbound tools or store provider credentials. Before beta, complete a data-flow and threat model specific to the selected vertical and obtain appropriate legal/compliance review. This is an engineering baseline, not a legal opinion or compliance certification.

## Essential controls
- Secrets: `.env` ignored, `.env.example` may list names only when needed. Never place keys in public client environment variables, screenshots, Git or model prompts. Rotate exposed secrets; review history and access.
- Identity: server-side authentication and authorization; per-user ownership checks, least-privilege service roles; MFA for maintainers where available. Do not trust client-supplied user IDs.
- Data: minimise collection, purpose-limit access, document provider transfers and retention, protect transport/storage, provide clear deletion/export mechanisms; test deletion from derived data and backup expiry. Use synthetic test fixtures. Personal Google Drive is not customer storage.
- Inputs/outputs: validate type, size and schema; encode untrusted UI output; treat retrieved content as untrusted, including embedded instructions. Model output cannot grant permissions, directly execute SQL/shell or authorize actions.
- Actions: tool allowlist, explicit user approval of consequential requests, server-side scope verification, idempotency, receipts, audit and revocation. No general autonomous account access.
- Abuse/cost: authenticated limits, per-user/global quotas, timeouts, bounded output and retries, monitor spend, disable provider on budget breach. Limit file types/sizes and scan untrusted uploads before enabling them.
- Supply chain: review dependency purpose/license, pin via lockfile, check vulnerabilities and update deliberately. Restrict CI permissions. No unknown scripts executed blindly.
- Logging: structured, redacted diagnostic events; do not log raw prompts, keys or personal information by default. Restrict log access and retention.

## Threat register (initial)
| Threat | Primary mitigation | Verify before beta |
|---|---|---|
| Prompt injection | Isolate instructions from data; deterministic permissions | Adversarial source/tool tests |
| Cross-user disclosure | Ownership checks and tenant-scoped retrieval | Negative access tests |
| Hallucinated advice | Sources, deterministic rules, abstention | Domain eval and critical-error review |
| Excessive agency | No arbitrary tools; approval and scoped execution | Unauthorized action tests |
| API spend abuse | Quotas and cost circuit breaker | Budget and retry tests |
| Credential compromise | Server-only secrets, access control, rotation | Secret scan and bundle review |
| Data loss | Restricted encrypted backups and restore drill | Restore and deletion tests |

## Incident response
Stop unsafe functionality, isolate affected access, preserve minimal redacted evidence, notify designated owner, rotate exposed credentials, assess user impact and applicable notification duties with qualified review, fix and verify before recovery. Do not conceal incidents. No incident response contact or production system exists yet.

## CP-001 implementation boundary
Loopback-only server, static allowlist, same-origin POST guard, CSP and bounded request input. Local browser storage is not encrypted or authenticated: only use synthetic/non-sensitive information. Exported files may contain saved text; handle them appropriately. Disabled provider adapter has per-process count/output limits and timeouts, not a hard monetary cap. It may transmit user text to a provider if the founder deliberately enables it and selects the live checkbox; this must remain disabled until privacy and spending decisions are approved. No public access or production security claims.
