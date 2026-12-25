# Operations, cost and infrastructure

## Starting environment
Founder-reported Google account storage: 5 TB, unverified. No confirmed billing accounts, API credits, GitHub repo or hosting. F01 is local and mock-only with zero intended paid cloud usage. Local hardware, internet access and software availability still need to be checked.

## Storage plan
Use Git for small source and documentation files; approved private remote for collaboration. Google Drive may hold non-sensitive licensed research, anonymised data, release archives and backups subject to account terms and access policy. Do not preallocate terabytes unnecessarily; measure actual use. Never store API keys, raw customer records or production database backups in personal accounts. Use purpose-built secured database/object storage for production. Avoid duplicated storage of sensitive information. Test restoration before relying on backup. Document access, retention and deletion.

## Cost controls
No spending without founder-approved monthly cap and explicit provider choice. API subscriptions for consumer chat products should not be assumed to cover API usage. Before real integration, verify current provider pricing, terms, regional availability and data handling. Measure input/output tokens, request counts, retries, storage and egress. Compute per-successful-task cost including failed attempts. Cache only where privacy and staleness permit; prefer deterministic functions for simple work. Use circuit breakers, per-user quotas and configurable model selection. Do not automatically switch to another paid provider on failure without budget authorisation.

### Illustrative budget model (not a quote or forecast)
For 100 users with 30 requests per month, 3,000 requests total. If average actual AI cost were ₹1 per request, model spend would be ₹3,000/month; at ₹5 it would be ₹15,000/month, before infrastructure and support. These are scenario assumptions only. Measure real usage and prices before choosing a subscription or free tier.

## Release process (future)
Private branch -> review -> automated checks -> staging -> acceptance and security review -> founder deployment approval -> production -> monitoring. Keep migrations reversible where practical; use backups and recovery procedure. Avoid storing customer data in test environments. No production writes from AI development sessions without controlled authorisation.

## Business measures
Activation = users completing first meaningful workflow / eligible new users. Task success = verified completed tasks / attempted tasks with known results (also report unknown results). Repeat use = users returning for another real task within defined period. Cost per success = total workflow operating costs / verified successes. Track critical errors and refunds/complaints. Set thresholds after pilot baseline, not arbitrarily.

## Support and governance
Before beta assign an owner for incidents, feedback, deletion requests and provider changes. Publish accurate product limitations and privacy disclosures. Keep a decision record for pricing, marketing claims and any material use of customer data. Never claim guaranteed results or audited compliance without evidence.
