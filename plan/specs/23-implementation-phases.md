# Implementation phases

## Purpose, scope and governance

Translate the master specification's phases 0–10 into reviewable deliverables with dependencies and acceptance gates. No application implementation is authorized by this documentation package. Foundational documentation must be reviewed and approved before implementation. Claude Code must obtain approval before proceeding to each next major phase, preserve implementation history and record actual results separately under `docs/milestones/`.

Every phase follows: read approved specifications → inspect current implementation → identify dependencies/scope/security implications → implement migrations/domain/API/UI as relevant → execute checks → validate acceptance → record results and limitations → update milestone status → obtain next-phase approval. Dates, staffing and effort estimates remain uncommitted.

## Proposed MVP and deferred scope

**Recommendation requiring review:** a manual-entry CRM MVP consists of phases 1–4 after phase 0 approval: personal-tenant foundation, governed company directory and usable private provisional companies, private people/contacts/affiliations, opportunities/applications and configurable pipeline/history. This is a relationship-management product even without integrations or AI; relationships do not require an application.

A **separate proposed pilot extension** may include a bounded phase 5 subset: manual unified activities, notes, tasks/reminders, interview scheduling, documents and offer records. The exact subset and storage/reminder delivery dependencies must be approved before work. Manual communication logging may precede full email inbox/thread ingestion. Do not silently label all phase 5 features MVP.

Gmail/Outlook/calendar synchronization, advanced AI, autonomous automation, commercial pricing/payment collection, advanced analytics and browser extension remain deferred until their phases and decisions are approved. Basic authorization, tenant ownership, security, auditability and future entitlement boundaries are foundational; they cannot be postponed until commercial billing. Privacy/export/deletion obligations applicable to any pilot must be met before using real subscriber data.

## Phase plan

| Phase | Scope and entity families | Dependencies | Exit criteria |
|---|---|---|---|
| 0 Planning and engineering foundation | Requirements traceability, decisions, ERDs, SDBES, physical schema, RLS, migration plan, MVP boundary | Master specification and prior documentation reconciliation | Complete nonempty package; conflicts and proposed choices visible; approved foundational baseline |
| 1 Platform foundation | Users/profiles/preferences, tenants/members, authentication, registration/provisioning, reference data, roles, migration/test infrastructure | Phase 0 approval; auth/version/ORM choices affecting implementation | One private personal tenant per registered job seeker; trusted context; RLS/constraint/pool tests pass under runtime role; no recruiter/employer accounts |
| 2 Global company directory | Companies/branches/domains/aliases, search, submissions/provenance/verification, deduplication, tenant companies/provisional resolution | Phase 1; moderation and provisional physical design approval | Shared approved identities; private usable provisional profiles; no automatic publication; safe resolution and branch consistency; independent tenant links |
| 3 CRM relationships | People, emails/phones/profiles, contacts, role assignments, affiliation history, basic relationship timeline contract | Phase 2 and same-tenant ownership constraints | Person/contact distinction; multiple roles/channels/affiliations; relationships without application; cross-tenant negative tests pass |
| 4 Career pipeline | Opportunities/sources/contact links, applications/contact links, configurable pipelines/stages, stage history, Kanban/details | Phase 3; application-attempt policy and concurrency contract | Save/shortlist before applying; atomic validated transitions/history; stage/pipeline/tenant consistency; keyboard Kanban alternative; no contradictory mutable status |
| 5 Engagement management | Unified activities and explicit links, communications, interviews/participants, assessments, tasks/reminders, documents/versions/links, offers | Phase 4; approved storage/reminder/retention decisions | Single coherent timeline; private files; correct timezone behavior; multiple interview rounds; private precise compensation; approved pilot subset clearly distinguished from full phase completion |
| 6 External integrations | Provider catalog, connections/credentials, sync jobs/logs/webhooks; Gmail/Outlook/calendar and association | Phase 5; provider scopes/terms and OAuth approval | Minimal scopes; encrypted tokens; refresh/revocation; incremental sync; dedupe/replay/rate-limit recovery; no credential leakage |
| 7 AI intelligence | Providers/models, conversations/messages, insights/evaluations/runs/usage, embeddings; job/resume/interview/career recommendations | Phase 4 foundation; relevant phase 5 data; phase 6 only for integrated content | Isolated retrieval/vector tests; versioned prompts/evaluations; structured outputs; cost/entitlement checks; injection resistance; no private-to-global promotion |
| 8 Automation | Rules/triggers/conditions/actions/runs/approvals; reliable event execution | Relevant domain events; phase 7 for AI actions; approved approval policy | Tenant/permission/entitlement checks; idempotent retries; observable runs; human approval for consequential external actions unless separately authorized |
| 9 Commercial SaaS | Plans/subscriptions/features/entitlements, invoices/payments/usage, billing integration and governance operations | Stable core; pricing/billing/provider/retention approval | Server-enforced limits; verified webhook replay; upgrade/downgrade/cancel do not replace tenant or delete CRM; auditable commercial lifecycle |
| 10 Production readiness | Security review, cross-tenant penetration testing, performance, observability, disaster recovery, deployment/operations handover | All enabled release features; operational owner and objectives | Material findings resolved or explicitly accepted; backup/restore rehearsal; safe deployment recovery; incident/export/deletion runbooks; release approval |

## Dependency model

```mermaid
flowchart TD
    P0[0 Approved planning] --> P1[1 Platform]
    P1 --> P2[2 Directory]
    P2 --> P3[3 Relationships]
    P3 --> P4[4 Career pipeline]
    P4 --> P5[5 Engagement]
    P5 --> P6[6 Integrations]
    P4 --> P7[7 AI foundation]
    P5 --> P7
    P6 -. Integrated content only .-> P7
    P7 --> P8[8 AI automation]
    P4 -. Non-AI rule events .-> P8
    P4 --> P9[9 Commercial services]
    P5 --> P10[10 Release readiness]
    P6 --> P10
    P7 --> P10
    P8 --> P10
    P9 --> P10
```

The diagram shows prerequisites, not blanket authorization or a requirement to implement every deferred feature before a limited approved release. Phase 10 validates every enabled feature in that release; disabled future capabilities do not need implementation merely to complete core readiness. Security and operations reviews begin in earlier phases rather than waiting until phase 10.

## Milestone evidence and change control

For each phase, record approved scope and source decisions, implementation commit(s), migration identifiers, tests executed with runtime role/environment, acceptance results, known limitations, security findings and next-phase approval. Use statuses such as planned, approved, in progress, blocked, verified and accepted, with evidence for each change. Do not mark planned specifications as implemented documentation.

A partial phase needs a precise delivered/deferred inventory and does not claim full phase completion. Any material departure from required architecture, choice of paid provider or widening of external-action authority must be reviewed and recorded in `plan/DECISIONS.md`. Keep tenant ownership independent of subscription changes through every phase.

## Outstanding decisions and references

Approve final MVP/pilot boundary, version/framework/provider choices, moderation capacity, application reattempt policy, retention/legal market, operational budgets and recovery/performance objectives. Related: [requirements](01-product-requirements.md), [physical schema](06-postgresql-schema-design.md), [security](08-security-and-rls.md), [quality](21-testing-and-quality.md), [deployment](22-deployment-and-infrastructure.md), [roadmap](../ROADMAP.md), [decisions](../DECISIONS.md).
