# Application acceptance and commercial readiness gates

The target is a useful, reliable application, not a higher subjective progress percentage. Every gate needs an observed result. Do not mark a production gate passed merely because a mocked or local test passed.

| Area | Acceptance criteria | Outstanding evidence |
| --- | --- | --- |
| Core problem solving | Diagnose a problem, distinguish evidence and hypotheses, create a feasible plan, record numerical outcomes and retain plan revisions | Live model evaluation on representative goals, missing facts and impossible constraints |
| Decision intelligence | Compare options with user-defined weights, unknown scores, resource limits and sensitivity; support execution | Representative real user decisions and outcome follow-up |
| Interface | Keyboard navigation, mobile and desktop layouts, error recovery, understandable controls | More real-device and accessibility checks; independent usability feedback |
| Documents | Accurate extraction, source-location retrieval, selected evidence, reference-label validation | Large/complex document benchmark, scanned-document policy and real-model factual accuracy |
| Backend | Validated request bodies, graceful failure, bounded resources, no hidden uploads | Live provider, concurrency and deployment verification |
| Memory | Scoped editable memory, clear user control, no cross-workspace leakage | Additional race, multi-device and recovery testing |
| Privacy/security | Device encryption, encrypted export, RLS, consent, no credentials exposed | Independent security review, distributed abuse protection, live Auth policy testing, deletion/retention verification |
| Cloud | Explicit sign-in, revisioned backup, conflict review, safe local restore | Dedicated free project, live two-account tests, provider quota checks, live encrypted backup and recovery validation |
| Advanced AI | Grounded evidence, retrieved encyclopedia source links, source-label warnings, incomplete answer detection, structured mission analysis and deterministic quantitative tools | Blind evaluation of real model answers; compare against baseline, independently verify factual claims |
| Commercial readiness | License inventory, data-flow review, support/recovery plan, consented beta, no unresolved critical issues | Verify hosting/model terms, rights to assets/fonts, ownership, privacy terms, support and beta outcomes |

## Current data flow

- Local calculations, project search and document retrieval stay on the device.
- Plaintext JSON exports are explicitly identified as such. Passphrase-encrypted exports use PBKDF2-SHA256 and AES-256-GCM; no recovery mechanism exists. Optional encrypted cloud snapshots use the same local encryption; the server receives ciphertext only. Legacy plain snapshots remain readable by the database service. Passphrase recovery is not supported.
- When users choose live AI, their submitted prompts and selected reference data are sent to the configured provider. Recording transcription sends the audio to the configured speech provider after consent.
- Optional cloud backup is disabled unless configured. No automatic uploads or sync. Cloud restore/merge preserves local-only and remote-only projects, requiring explicit choices on conflicting records; deletion is not inferred.
- Third-party fonts/assets and dependencies must be reviewed for licensing and network privacy before commercialization. The current GitHub repository visibility must be reviewed by the owner before commercial disclosure.

## Controlled beta acceptance

Use synthetic or non-sensitive fixtures first. Recruit volunteers only after the live security and hosting gates are passed. Evaluate task completion, correctness, usefulness, error recovery and privacy comprehension. Record denominator, task, expected outcome, actual outcome and severity of failures. Do not count duplicate executions as additional users. No sensitive telemetry or analytics without explicit consent. The target of at least 90% positive feedback is a goal, not a measured result.

No paid subscription, public launch, production deployment or commercial valuation claim is authorized by this document.
