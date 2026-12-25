# Defect register


Severity: S0 security/privacy or destructive issue (stop release); S1 core workflow blocked; S2 significant degraded behaviour; S3 minor issue. Prioritise based on actual impact.

For each defect record unique ID, date, environment/version, reproduction steps using synthetic data, expected vs actual, severity, relevant logs (redacted), owner, status, fix commit, regression test and verification result.

Known planning blockers: product vertical unselected; external data access, budget and infrastructure unapproved. Track these in TASKS.md, not as software bugs.

## 2026-12-24 • v0.2 • Chromium 156 • Codex • local files, no commits

- B001 (S1) resolved here. CP-001 loopback navigation failure did not recur with approved browser process permissions.
- B002 (S2) resolved. At 360px the plus action lost its name. Added an accessible name, larger touch targets and keyboard tests.
- B003 (S2) resolved. Changing the goal left an unrelated result available. Edits now invalidate previews and late responses. Verified with a changed sample.
- B004 (S2) resolved. Pasting overlong text truncated input and failed previews could show raw details. Added trimmed validation and safe retry. Covered by 2,001-character, 500 and aborted network cases.
- B005 (S2) resolved. A new objective after saving reused the saved plan. Successful saves now reset the form. Chromium regression passed at 360 and 1280.
