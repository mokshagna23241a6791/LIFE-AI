# Protected release candidate validation

## Current limits
Development stays at zero additional expenditure. The Vercel team is Hobby; commercial use requires a suitable permitted hosting plan. Do not circumvent deployment or provider quotas. The most recent listing returned 100 deployments for the project within the preceding day; leave the existing ready preview intact until quota is available. Do not promote to production.
Supabase has one Free organization and no project at the time of inspection. Confirm the intended organization with the owner before provisioning; verify cost first. Cloud backup remains disabled until a reviewed dedicated project is configured.

## Verified local release controls
- The portable build generates script hashes after bundling and uses a restrictive CSP. Inline styles remain permitted for the existing interface; remote fonts are removed from the portable build. Only same-origin connections and assets (plus necessary data/blob resources) are allowed. This is defense in depth, not an independent security audit.
- Device profiles use compact version-2 encrypted records and can still open old numeric-byte records. Deletion requires a signed-in profile and exact typed profile name; it preserves guest and cloud records. Cross-tab checks reduce stale overwrites but do not constitute transactional storage across browser processes.
- Chat GET is configuration-only; generation requires POST. Warm-instance guard: at most 2 concurrent, 5 starts/minute and 60 starts per rolling day, with provider cooldown. This does not enforce a distributed account quota. Check actual provider limits in the provider dashboard.
- Browser CI runs Chromium and Firefox with synthetic documents, identities and mocked network responses.

## Real-model evaluation, when the protected preview is ready
The default invocation is free of network requests:
```sh
node scripts/evaluate-live-ai.mjs
```
The benchmark has 12 synthetic cases, covering arithmetic, budgets, study allocation, measured outcomes, missing evidence, citation labels, embedded instructions, action claims and feasibility. Run in batches of 1–5 only after confirming available free provider quota.
Configure MOKSHAGNA_EVAL_ORIGIN with the exact reviewed protected preview HTTPS origin and MOKSHAGNA_EVAL_FREE_QUOTA_CONFIRMED=true in the operator's environment. If already authorized, configure the Vercel automation bypass secret directly in the environment; never paste or commit credentials. Do not disable deployment protection to run this test. If the plan does not support automation bypass, use an authenticated browser manually. Set MOKSHAGNA_EVAL_START (0-based offset) and MOKSHAGNA_EVAL_MAX (1–5) to select batches, then explicitly run:
```sh
node scripts/evaluate-live-ai.mjs --live
```
The runner sends only synthetic prompts to the specified project preview, refuses redirects, stops on service errors or rate limits, and does not retry. It reports exact known-answer results without printing credentials or raw responses. A perfect result does not prove general intelligence; add independent human review of open-ended tasks, hallucinations, safety, multilingual performance and usability. Record the actual deployed commit, model identity, test dates, limitations and result denominators.
