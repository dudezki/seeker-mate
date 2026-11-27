# Testing and quality

## Purpose and scope

Define evidence required to consider a phase complete. The master specification mandates database, authorization, application, accessibility, performance, AI evaluation and automation idempotency tests appropriate to delivered capabilities. This is a future validation plan; no application, migration, penetration test or production readiness assessment has been executed in this documentation task.

## Test architecture and fixtures

Use unit tests for domain decisions, real-PostgreSQL integration tests for constraints/RLS/transactions, API contract tests for documented behavior, and end-to-end tests for essential user journeys. Mocked repositories cannot establish database isolation. Run tenant tests using the actual non-owner application database role without superuser or BYPASSRLS privileges; administrative-role tests are a separate suite.

Create synthetic tenants A and B, users limited to each tenant, a future multi-membership fixture, a revoked-member case, one approved company referenced independently by both tenants, two provisional private company profiles, and separate people, contacts, opportunities, applications and documents. Deferred-phase fixtures extend this pattern to integrations, embeddings and automations. Use synthetic data and credentials only. Do not copy private subscriber data into fixtures or CI artifacts.

## Mandatory negative isolation matrix

| ID | Attempt by tenant A | Required result |
|---|---|---|
| ISO01 | Read B's people, contacts or applications by ID/list/search/count | No private record or existence-revealing result |
| ISO02 | Update, delete, archive or restore B's records | Server denial; no database modification |
| ISO03 | Associate A contact with B person | Composite tenant FK rejects even through direct runtime-role SQL |
| ISO04 | Associate A application with B opportunity | Composite tenant FK rejection |
| ISO05 | Associate A document with B application | Composite tenant FK rejection |
| ISO06 | Use B integration connection or token | Authorization rejection; no provider call or token exposure |
| ISO07 | Retrieve B embeddings via exact/approximate similarity search | No unauthorized vector or associated content |
| ISO08 | Access B file metadata, object key or signed download | No authorized URL or content returned |
| ISO09 | Prime/retrieve shared cache keys using B parameters | No B result; tenant identity included in private cache partition |
| ISO10 | Execute/retry an automation as B | Tenant/actor validation denial before side effect |
| ISO11 | Infer B saved/applied/contacted/offer activity through shared company | No usage counts, private joins, suggestions or analytics leak |
| ISO12 | Read B unverified company submission | Invisible to ordinary subscriber A |

Test each path through relevant API, direct repository/database commands, background jobs, exports, bulk endpoints and nested writes. Negative tests must also establish positive permitted behavior so a globally broken endpoint cannot appear secure merely by denying everyone.

## Database invariant tests

- UUID primary identifiers use the approved generator and native uuid columns; FK fields preserve the parent's ID.
- Required named PK/FK/unique/check constraints and schema-qualified references exist.
- Tenant-owned references include tenant_id; all protected tables have enabled/forced policies and appropriate grants.
- Both tenants reference the same approved global company while private company profiles remain independent.
- Branch-company consistency rejects a branch from a different organization, including opportunities and affiliations.
- Application stage belongs to its pipeline and tenant; stage transitions and history commit or roll back together.
- Contact uniqueness and optional score bounds hold; affiliation end date cannot precede start date.
- Monetary precision, currency references, nullable relationships and primary contact-channel uniqueness follow the approved physical design.
- Updated timestamps actually change through the chosen trigger/application mechanism.
- Soft deletion, unique constraints, archived visibility, restoration conflicts and eventual purge behavior are deliberate.
- Missing tenant context returns no tenant data; malformed context fails safely; tenant_id reassignment is rejected.

## Transaction, pool and lifecycle tests

Reuse the same physical pooled connection for A then B. Repeat after successful commit, rollback, handler exception, cancellation and timeout. Verify no session tenant setting survives and no query escapes the intended transaction. Run concurrent requests with distinct tenants. Test worker reuse and retries similarly. Membership revocation and role reduction must be respected by newly authorized work according to the documented policy. Changing, cancelling or renewing a subscription must not change tenant ownership or silently delete data.

## Domain and application tests

Directory tests cover restricted writes, public-fact provenance, provisional use before approval, ambiguous deduplication, approved publication and safe company resolution/merge. CRM tests cover person/contact separation, multiple roles and affiliation history without requiring an application. Career tests distinguish saved/shortlisted opportunities from applications, multiple source/contact associations, configurable stages and complete transition history.

API contracts cover allowlisted fields, invalid UUIDs, errors, pagination, filtering, concurrency conflicts, idempotency and rate limits. End-to-end journeys cover registration/personal tenant creation, private relationship creation, opportunity save, application creation and stage transition. Later phases add interview timezone/DST cases, file upload/download authorization, provider webhook replay, incremental sync cursor recovery, AI prompt-injection and retrieval evaluations, approval expiry and automation retries without duplicate external effects.

## Accessibility and performance

Combine automated checks with keyboard-only use, targeted screen-reader inspection, focus/dialog recovery, zoom/reflow, small-screen layouts and reduced-motion behavior. Kanban must have an equivalent keyboard/touch transition command. Inspect real pending/error/offline/conflict states; static screenshots alone do not prove interaction quality.

Performance objectives remain outstanding until expected tenant/data volumes and service levels are approved. Record representative tenant-scoped query plans, pagination latency, directory search, pipeline rendering, job backlog and vector search behavior once relevant. Do not weaken RLS or remove constraints to reach a benchmark. Record dataset size, cold/warm cache and environment alongside results.

## Delivery gates and evidence

Each phase requires relevant unit/integration/API/end-to-end checks, build/type/lint checks selected for the actual stack, security/dependency scanning and acceptance review. Retain commit/version, environment, runtime database role, commands/checks, results, failures and limitations without secrets. Migration tests include clean install, ordered upgrade from the prior supported state and failed-change recovery. Before release rehearse backup restoration and compare restored relational/object/vector references.

No passing percentage replaces a review of material failures. Isolation failures block release. Independent review is appropriate for schema/RLS, privileged workflows and consequential AI/automation actions; self-review is not labeled independent. Update milestone records with actual evidence and obtain approval before the next major phase.

## Outstanding decisions and references

Finalize test framework/tooling, supported versions, performance thresholds, CI provider, accessibility review scope and external penetration-test ownership. Related: [schema](06-postgresql-schema-design.md), [RLS](08-security-and-rls.md), [AI](15-ai-intelligence-engine.md), [automation](16-automation-engine.md), [deployment](22-deployment-and-infrastructure.md), [phases](23-implementation-phases.md).
