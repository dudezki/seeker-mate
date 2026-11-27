# System architecture

## Purpose and scope

Define a commercial SaaS architecture that keeps company master identities reusable while isolating each subscriber's career data. The initial implementation direction is a modular monolith, not premature microservices. The master decision register labels that architecture proposed; this document elaborates the directed baseline without inventing approval. Vue 3 is selected; backend framework and supporting services remain proposed.

## Runtime architecture proposal

```mermaid
flowchart LR
  Browser[Vue 3 subscriber interface] --> API[Versioned REST boundary]
  API --> Auth[Authentication and tenant authorization]
  Auth --> Domains[Modular business services]
  Domains --> DB[(PostgreSQL seekers_db)]
  Domains --> Files[Private object storage]
  Domains --> Events[Durable event delivery where justified]
  Events --> Worker[Tenant-scoped workers]
  Worker --> Domains
  Worker --> Providers[Authorized email calendar AI billing adapters]
  Domains --> Obs[Redacted audit metrics and tracing]
```

One backend deployment may host separately structured domains; workers may be a separate process from the same codebase. This is not a demand for a queue, Redis or paid storage during MVP. Introduce each component when the approved feature needs it, retaining isolation and recovery contracts.

## Domain ownership

| Module | Owned responsibilities | Boundary |
| --- | --- | --- |
| platform | Users, profiles, settings and preferences | Identity is not tenant authorization |
| authentication | Sessions, login, account recovery and provider adapter | Provider selection remains open |
| tenancy | Tenant provisioning, membership, access resolution | Stable ownership independent of billing |
| directory | Approved organizational master data | No private people or CRM history |
| reference | Shared standardized classifications/geography | Reviewed controlled writes |
| crm | Tenant company profiles, people, contacts, affiliations | All private including individual public-profile details |
| career | Opportunities, applications, pipelines, interviews, assessments, offers | Enforces tenant and pipeline consistency |
| engagement | Unified activities, communications, documents, notes, tasks, reminders | Explicit association contracts |
| integration | Connections, credentials, sync and webhooks | No frontend access tokens |
| intelligence | Model routing, retrieval, prompts, evaluations, runs and cost | Tenant-restricted source and outputs |
| automation | Trigger-condition-action execution | Approval, entitlement and idempotency gates |
| billing | Plans, subscriptions, entitlements, invoices/payments/usage | Never changes tenant ownership |
| governance | Verification, provenance, merge history, audit, privacy operations | Directory authority does not grant private-data access |

Each module defines controllers/contracts, validation, services, repositories, authorization, events, business rules and tests as applicable. An automation code module may own records in the proposed `intelligence` schema; module boundaries and database namespaces are related but not identical concepts.

## Dependencies and consistency

```mermaid
flowchart TD
  CRM[CRM] --> Tenancy[Tenancy access contracts]
  Career[Career] --> CRM
  Career --> Reference[Reference]
  CRM --> Directory[Directory read and resolution contracts]
  Engagement[Engagement] --> CRM
  Engagement --> Career
  Integration[Integration] --> Engagement
  AI[Intelligence] --> Retrieval[Tenant-authorized retrieval contracts]
  Automation[Automation] --> Commands[Authorized domain commands]
  Commands --> CRM
  Commands --> Career
  Billing[Billing] --> Entitlements[Entitlement contracts]
```

Arrows indicate permitted contract dependencies, not permission to mutate another module's tables arbitrarily. Modules expose explicit application services and typed domain events. Keep SQL ownership clear. Foreign keys enforce durable cross-module invariants. Transactions should encompass related relational changes such as stage movement plus history. External effects occur after durable commit, with outbox delivery when justified, idempotency keys and reconciliation.

Avoid circular service dependencies by using a coordinator or events with defined consistency rather than generic service locators. Do not split into services until operational scaling or ownership justifies the additional failure modes. Extraction later requires explicit contracts, not speculative network calls now.

## Security and failure boundaries

Authenticate and authorize before starting tenant work. Runtime database roles cannot own protected tables or bypass RLS. Each worker establishes validated transaction-local context. Tenant identity propagates through object metadata, cache keys, search indexes, vector retrieval, events and tracing. No shared directory endpoint may count or expose private relationships. Privileged moderation and operational access are separate narrow capabilities.

Provider outages should yield actionable deferred/failed states without rolling back committed unrelated CRM edits. Define retry, cancellation and partial-failure behavior per operation. Untrusted emails, documents and AI output cannot directly execute domain commands.

## Implementation guidance, acceptance and open choices

Select framework, ORM, provider and deployment versions after approval and actual environment verification. Drizzle is preferred in the source; Prisma is an alternative, not a silent substitute. NestJS, Redis/BullMQ and S3-compatible storage are proposals. AI orchestration may use TypeScript or a separately justified Python component.

Architecture acceptance requires one owning module per entity, explicit approved dependencies, testable domain rules and no directory-to-private-data disclosure. Review transaction and event failure paths. See [database](03-database-architecture.md), [tenancy](07-multi-tenant-architecture.md), [security](08-security-and-rls.md), [API](19-api-design.md) and [deployment](22-deployment-and-infrastructure.md). Authentication, hosting, billing, exact module contracts and performance objectives remain unresolved.
