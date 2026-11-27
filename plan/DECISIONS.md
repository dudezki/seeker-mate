# Architectural decision register

Baseline: supplied master v1.0, November 27, 2026. Original statuses are retained below. Required/selected decisions are foundational; proposed standards and technologies remain unapproved implementation choices. Initial architecture direction is to plan a modular monolith, while its register status remains Proposed architecture pending foundation review.

## Source decisions

| Decision | Status |
|---|---|
| Product name: Seekers | Selected |
| Product category: Career Relationship Management | Selected |
| Job-seeker-only authenticated end users | Required |
| Multi-tenant SaaS architecture | Required |
| Shared public company directory | Required |
| Shared public company branches | Required |
| Private tenant company profiles | Required |
| Private people and contacts | Required |
| Separate people and contact entities | Required |
| Person-company affiliation history | Required |
| Separate opportunities and applications | Required |
| Configurable career pipeline | Required |
| PostgreSQL database | Required |
| UUID-based PK and FK standard | Required |
| PostgreSQL 18 and native UUIDv7 | Proposed standard |
| Domain-based PostgreSQL schemas | Proposed standard |
| Composite tenant foreign keys | Required |
| PostgreSQL RLS | Required |
| Vue 3 frontend | Selected |
| Modular monolith | Proposed architecture |
| NestJS backend | Proposed |
| Drizzle ORM | Proposed |
| pgvector | Proposed |
| Redis and BullMQ | Proposed |
| S3-compatible storage | Proposed |
| Authentication provider | Outstanding |
| Hosting provider | Outstanding |
| Billing provider | Outstanding |
| Commercial pricing | Outstanding |
| Brand trademark and domain availability | Outstanding |
| Data retention periods | Outstanding |
| Global company moderation policy details | Outstanding |
| Provisional company physical implementation | Outstanding |
| Final MVP feature boundaries | Requires review |

## Proposed physical and delivery resolutions — review required

| ID | Proposal | Rationale and consequences | Approval |
| --- | --- | --- | --- |
| ADR-P01 | Manual career CRM MVP through phases 1–4 plus foundational privacy/security | Preserves full product architecture; defers integrations/AI/automation/commercial billing | Pending |
| ADR-P02 | Nullable crm.tenant_companies.company_id, provisional_name and resolution_status | Users proceed before moderation; stable tenant account id; unique resolved (tenant_id,company_id) | Pending |
| ADR-P03 | Resolve duplicate private accounts only through explicit tenant-scoped consolidation | Preserves private relationships and avoids accidental cross-tenant or silent merges | Pending |
| ADR-P04 | Add crm.contact_role_assignments pure association table | Required multiple roles per contact need explicit relational edges | Pending |
| ADR-P05 | Guard opportunity/affiliation branch consistency with database triggers | Supports provisional accounts without duplicating mutable company identity; concurrency tests required | Pending |
| ADR-P06 | Permit repeat application attempts using attempt_number | Preserves history; unique tenant/opportunity/attempt; numbering needs locking | Pending |
| ADR-P07 | Prevent MVP pipeline reassignment for existing applications | Preserves stage-history meaning; future migration workflow must map historical stages | Pending |
| ADR-P08 | Archive private records while retaining business uniqueness | Restore same row instead of creating duplicate accounts/contacts; hard deletion remains controlled | Pending |
| ADR-P09 | Distinguish tenant-scoped audit events from restricted platform-only logging | Prevents nullable tenant ownership from becoming a policy bypass | Pending |
| ADR-P10 | Credentials and provider/model catalogues use restricted platform ownership; tenant connections/runs remain private | Source labels broad namespaces private but catalogues require explicit access classification | Pending |

## Alternatives requiring an explicit choice

- ORM: Drizzle preferred by source vs Prisma alternative. Evaluate composite FKs, schemas, RLS transactions and migration fidelity; approve one before code generation.
- Authentication: managed identity provider vs self-hosted/session service. Evaluate session security, subject mapping, onboarding and membership bootstrap, account recovery, cost and ownership. No provider selected.
- Hosting: managed/container platform vs operated infrastructure. Evaluate PostgreSQL 18 availability, backups, secret management, observability, residency and operational ownership. No provider selected.
- Billing: provider-backed checkout/subscriptions vs deferred commercial pilot. Define webhook validation, idempotency, entitlements, regional/tax needs and cancellation behavior; pricing/provider unresolved.
- Storage/queue/vector services: S3-compatible, Redis/BullMQ and pgvector remain proposals. Confirm real need and deployment support per phase.

## Approval and change process

For each finalized decision record date, owner/approver, source, context, alternatives, rationale, security/operational effects and affected specs. Do not silently upgrade Proposed to Selected. Supersede old entries explicitly. Review unresolved provisional/moderation policies and final MVP with the user before affected implementation. Earlier partial-context decisions remain archived, not erased.

## Approval log (user decisions, 2026-11-27)

| Item | Decision | Notes |
|---|---|---|
| Implementation | Authorized, starting with Phase 1 | Approval needed again before each later major phase |
| ADR-P01 MVP boundary | **Approved**: phases 1-4 manual career CRM | ADR-P02..P10 still Pending; each must be approved before its phase |
| Backend | **NestJS approved** (TypeScript, Node 22) | Modular monolith retained |
| ORM | **Drizzle approved**, delegated to engineering judgement | Conditions: hand-reviewed SQL migrations, RLS/roles/triggers in raw SQL, Phase 1 spike must prove composite FKs, pgSchema and transaction-local `set_config`; fall back to Prisma only via a new decision |
| Authentication | **Better Auth approved** (self-hosted library, users in our PostgreSQL) | Conditions: verify current version/maintenance before install; sessions/cookies hardened; tenant provisioning and membership remain our server-side code; account recovery/email provider and MFA scope still to decide |
