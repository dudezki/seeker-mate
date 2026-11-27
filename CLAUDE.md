# Claude Code — Seekers engineering governance

## Current authorization and authority

**Phase 1 (platform foundation) is authorized as of 2026-11-27 (see plan/DECISIONS.md approval log). Later phases need fresh approval. Deploying/provisioning infrastructure and paid services remain unauthorized; the authentication provider is undecided, so build no auth integration until it is recorded.**

Read README.md, plan/README.md, plan/REQUIREMENTS.md, plan/DECISIONS.md and relevant plan/specs/ before future implementation. The supplied plan/sources/master-project-specification-v1.0.md preserves the approved requirement source; detailed proposals remain proposals until finalized. Preserve plan/archive/ as history; do not treat archived partial-context specifications as current guidance. Conflicts must be recorded and resolved explicitly.

## Binding engineering rules

1. Read project and relevant specifications before implementation; inspect existing implementation and preserve history.
2. Treat approved specifications as the architectural source of truth and document changes in plan/DECISIONS.md.
3. Follow the initial modular-monolith planning baseline; avoid premature microservices and keep explicit domain boundaries.
4. Use Vue 3 frontend and PostgreSQL primary relational storage. Keep other framework/provider choices in their recorded status until approved.
5. Follow the Seekers Database Engineering Standard (SDBES), native UUID identifiers and approved UUIDv7 generation. PostgreSQL 18 native uuidv7() is the proposed standard. UUIDv4 fallback needs explicit approval. Pure association composite PKs are allowed where documented.
6. Name all PK/FK constraints; schema-qualify references and use composite ownership FKs for every tenant-owned relationship.
7. Enforce PostgreSQL RLS, trusted transaction-local tenant context and separate non-owner runtime/migration roles. Authentication and server-side authorization remain mandatory.
8. Share only approved public organizational master data. Never create global individual people, emails, affiliations, recruiter profiles or shared private career intelligence.
9. Keep subscriber-owned CRM, transactions, engagement, integrations, AI, embeddings and automation tenant-private across SQL, storage, search, caches, jobs and tools.
10. Keep tenant ownership separate from subscriptions/entitlements. Changing a subscription must not allocate a new tenant or automatically delete records.
11. Initially provision personal job-seeker tenants; do not introduce recruiter/employer accounts or collaborative workspace scope without approval.
12. Separate people from contacts and opportunities from applications. Allow relationships without applications; use configurable pipeline stages and record every transition atomically.
13. Prefer configurable business classifications and explicit relational junctions over hardcoded enums or unchecked polymorphic pointers.
14. Use version-controlled migrations, precise decimal money, UTC events, suitable indexes, controlled deletion and reviewed backup recovery.
15. Require automated tests, actual-runtime-role RLS tests and mandatory cross-tenant negative tests. Do not claim a test or security review ran without evidence.
16. Document architectural changes and update docs/milestones after each completed phase; distinguish implemented from planned behavior.
17. Do not silently change scope or architecture. Request approval for material deviations and before each next major development phase.
18. Do not introduce paid infrastructure, services, model downloads or dependencies requiring approval without it. Never commit credentials/tokens/keys.
19. Human approval is required for consequential external AI/automation actions unless separately authorized. Enforce permissions and entitlements server-side.
20. Preserve data provenance, privacy, licensing and moderation boundaries; public availability is not permission to reuse personal information.

## Phase execution protocol, after authorization

1. Review relevant specs and approval status; inspect existing implementation.
2. Identify dependencies, define the phase scope and security implications.
3. Resolve outstanding decisions that block that scope; record approval and rationale.
4. Implement reviewed migrations, domain services, API contracts and frontend features in dependency order.
5. Run automated checks and security/acceptance tests appropriate to that phase.
6. Document actual results, artifacts, environment and limitations without secrets.
7. Update milestone status, known defects and decision register.
8. Obtain user approval before proceeding to the next major phase.

Do not begin unrestricted application implementation before foundational documentation has been reviewed and approved. Documentation existence is not phase approval, production readiness or evidence of deployed security.
