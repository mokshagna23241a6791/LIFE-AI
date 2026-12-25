# MOKSHAGNA AI — development handoff

## Product mission
Personal intelligence and execution: understand, investigate, evaluate, decide, execute, monitor and adapt. Develop AI intelligence and practical functionality in parallel. Creator attribution: MOKSH09NAX_'s.

## Constraints
Zero spending until explicit owner approval. No paid upgrades or billing activation. Keep user data private, isolate accounts, keep credentials server-side and never commit secrets. Obtain consent before external processing. No automatic development deployments; batch ten meaningful modifications, validate, then manually deploy. Keep previous stable release available.

## Resume point
Branch: repair/credential-isolation. Release 01: modifications 1–9 implemented; modification 10 has passed automated Node and Chromium smoke checks but remains an integrated release gate until security, real-provider and broader device testing are complete. 223 Node tests passed (146 added since the previous functional checkpoint); 17 Chromium smoke checks passed on synthetic fixtures and a mocked chat endpoint. Verified runs: Development validation 51797819382, Local prototype checks 51797819347, Browser smoke checks 51797819462 at 753fd178. Project memory is opt-in and scoped to one project, with JSON backup restore and duplicate rejection. Local PDF (selectable text), DOCX body and XLSX cached cell/formula extraction are integrated; scanned PDFs, full layout, legacy Office and OCR are not supported. Dependency lock was generated in CI and committed. Request cancellation, long-prompt section progress and warm-instance admission guard are implemented; the latter is not distributed quota enforcement. Next: review security and provider limits, real authenticated preview tests without paid upgrades, confirm deployment restriction and free quota before one batched preview deployment. Cloud authentication/RLS, cross-device sync, cloud backups, provider fallback and public beta remain later milestones.

## Validation
Use Node version specified in package.json. Run npm run build and node --test. Inspect scripts/portable.mjs and dist output; browser-test mobile and desktop, planner, saved evidence, attachments, voice, and error recovery. Do not report unrun tests as passed. Review changes for regressions and secrets. Update this handoff after meaningful work. Never include private user information or API credentials here.

## Infrastructure
GitHub source; Vercel preview hosting; Groq AI and transcription. Supabase cloud integration pending; verify project access and free plan before provisioning. Cloudflare fallback not implemented. Existing app uses local browser profiles; cloud isolation and persistence require implementation and testing. Free quotas and commercial terms must be verified. ChatGPT subscription is not an application runtime dependency.

## Beta gate
No public beta until access control, data deletion, abuse controls, security and functional tests pass. Target 100+ voluntary testers, 90% positive feedback as a goal not a measured result. No unresolved critical vulnerabilities. Preserve ownership and document third-party licenses. Do not claim acquisition value without evidence.
