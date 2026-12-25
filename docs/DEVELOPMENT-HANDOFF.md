# MOKSHAGNA AI — development handoff

## Product mission
Personal intelligence and execution: understand, investigate, evaluate, decide, execute, monitor and adapt. Develop AI intelligence and practical functionality in parallel. Creator attribution: MOKSH09NAX_'s.

## Constraints
Zero spending until explicit owner approval. No paid upgrades or billing activation. Keep user data private, isolate accounts, keep credentials server-side and never commit secrets. Obtain consent before external processing. No automatic development deployments; batch ten meaningful modifications, validate, then manually deploy. Keep previous stable release available.

## Resume point
Branch: repair/credential-isolation. Release 01: modifications 1–5 have implementation on the development branch: execution evidence, problem diagnosis, decision comparison, risk/feasibility, and initial adaptive project checkpoints. Decision comparison uses user ratings and uncertainty bounds, includes sensitivity, resource limits and a planner handoff. Adaptive checkpoints track blocked actions and separately record reported outcome status. 42 decision and 14 progress regression scenarios passed direct assertion checks; decision regression commit a50e0875 also passed both GitHub workflows. Final branch CI and full browser validation must still be confirmed. Local planner templates work independently of live AI by design; live planning requires user consent. Next: contextual memory (scoped to the active project), document ingestion, privacy, error handling/performance, integrated tests. Do not deploy until the ten-modification batch is complete and validated. Deployment restriction committed eab2452d; verify enforcement. Evidence validation and consent 8c7062db; diagnostic planner prompt 20c46693.

## Validation
Use Node version specified in package.json. Run npm run build and node --test. Inspect scripts/portable.mjs and dist output; browser-test mobile and desktop, planner, saved evidence, attachments, voice, and error recovery. Do not report unrun tests as passed. Review changes for regressions and secrets. Update this handoff after meaningful work. Never include private user information or API credentials here.

## Infrastructure
GitHub source; Vercel preview hosting; Groq AI and transcription. Supabase cloud integration pending; verify project access and free plan before provisioning. Cloudflare fallback not implemented. Existing app uses local browser profiles; cloud isolation and persistence require implementation and testing. Free quotas and commercial terms must be verified. ChatGPT subscription is not an application runtime dependency.

## Beta gate
No public beta until access control, data deletion, abuse controls, security and functional tests pass. Target 100+ voluntary testers, 90% positive feedback as a goal not a measured result. No unresolved critical vulnerabilities. Preserve ownership and document third-party licenses. Do not claim acquisition value without evidence.
