# AI preview

Preview requires GEMINI_API_KEY and GEMINI_MODEL in Vercel. Model configured initially as gemini-2.5-flash; availability must be verified by live request. Never commit credentials. Production chat remains disabled until authentication and durable quotas exist. Run node --test tests/chat.test.mjs for mocked regression checks. Live acceptance: unrelated questions, follow-up context, explicit error handling. No internet grounding or planner tool invocation yet.


Credential rotation: rebuild preview to load updated environment configuration.

Rebuild after correcting GEMINI_API_KEY value in preview.

Isolated preview uses general environment configuration, with no branch-specific key override.

Reload dedicated LIFE_AI_GOOGLE_KEY after user configuration.

Groq preview credential configured; rebuild for live validation.
