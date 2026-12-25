# Cloud backup activation checklist (review gate)
Cloud backup is manual, disabled by default, and available only in the hosted preview when explicitly configured. Local encrypted device profiles and local JSON backups remain independent.

## Verified development evidence
- Node test suite: 334 passed, 0 failed at 1023264b (run 51799028112).
- Chromium smoke checks: 27 passed at 1023264b (run 51799028023), including 10 new cloud checks with a mocked endpoint.
- PostgreSQL 16 row-level-security fixture checks: 12 groups passed at 72d05f58 (run 51799167403). Auth claims are synthetic; this is actual PostgreSQL policy evaluation, not live Supabase Auth validation.

## Before enabling
1. Confirm the dedicated Supabase organization and verify a zero-cost project is available. Do not create paid resources or attach billing.
2. Create a dedicated development project, verify active healthy status, review data API exposure and Auth settings. Require verified email accounts, disable anonymous sign-ins, restrict initial signup to controlled test users, and review JWT expiry.
3. Review and apply docs/database/workspace-schema.review.sql using a reviewed migration on the dedicated database only. Run security advisors. Do not apply auth-fixtures.ci.sql or workspace-policy-tests.ci.sql to a live Supabase database.
4. Configure preview-only environment variables directly in the deployment platform: LIFE_CLOUD_ENABLED=true, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY. Never commit credentials, never configure a secret/service-role key for this adapter, and never expose them in logs.
5. Test with two synthetic verified users and an unauthenticated client. Check own-row select/insert/update/delete, anonymous denial, cross-account denial, revision conflicts, sign-out and token expiry, local profile isolation, and cloud backup deletion. Inspect provider and hosting quota limits.
6. Keep the prior ready preview intact; deploy only an approved tested commit. Do not promote to production or invite real beta users until security and commercial hosting requirements are satisfied.

## Data model and boundaries
One cloud snapshot per authenticated user. The server resolves identity via the Auth endpoint and uses the user JWT plus a publishable key for data requests. RLS is the database authorization boundary. The app uses a UUID revision compare-and-swap; direct authenticated Data API users can modify their own rows, so this is an application concurrency guarantee, not an immutable audit trail. Restore merges new IDs and does not overwrite duplicates. The browser keeps access tokens in memory, discards refresh tokens, and requires reauthentication after token expiry. Remote token revocation can lag until expiry.
Cloud backup supports client-side passphrase encryption (PBKDF2-SHA256, 600,000 iterations; AES-256-GCM). The encrypted save request contains ciphertext and encryption metadata, never the passphrase or readable projects. Plain legacy backups are still readable JSON and must be treated accordingly. An encrypted snapshot cannot be downgraded using the plain backup UI. A lost passphrase cannot be recovered. Encryption depends on trustworthy application delivery and secure devices; it is not an independent security certification. Existing cloud backup controls do not perform automatic synchronization or account registration; signup/recovery flows, distributed abuse controls and live integration remain pending. The updated review-only schema must be used for the dedicated project; do not run CI fixtures on a live database. A cloud sign-in is separate from a local device profile; changing the local profile clears the cloud UI session.


Updated verified results: 13 PostgreSQL policy groups at a1624a86 (run 51803049089), and encrypted cloud browser flows at 2da82505 (run 51803219600). Actual Supabase provisioning and live Auth checks remain pending.

## Supabase Worker authentication checkpoint

The optional `LIFE_SUPABASE_ACCESS_ENABLED=true` Worker flag permits verified Supabase bearer identities and a bounded initial sign-in route when cloud configuration is enabled. Keep it false in deployed environments until regression and end-to-end tests pass. Public GET /api/cloud exposes only capability availability. HTTPS, same-origin JSON POST validation and shared quotas apply. Authenticated provider calls consume both identity and provider allowances; authenticated cloud calls consume one cloud allowance. Review quota behavior before beta.

Persistent sessions are not implemented: the existing browser discards refresh tokens, and AI/voice frontend authentication wiring remains pending. Do not enable the flag for general users or claim end-to-end readiness. Test two real controlled accounts, expiry, logout, account switching and unauthorized requests before deployment. Database-level simulated-claim isolation tests passed, with all temporary rows rolled back; these are not real login tests.
