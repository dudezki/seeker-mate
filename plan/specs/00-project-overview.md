# Seekers project overview

## Purpose and authority

Seekers is a commercial, multi-tenant **Career Relationship Management** platform for job seekers and career professionals. Its positioning is “The CRM built for job seekers”; its tagline is “Your career. Your pipeline. Your future.” The alternative positioning is “The Career Operating System.” This specification derives from the user-supplied Master Project Specification v1.0, dated November 27, 2026. It replaces the earlier incomplete historical reconstruction as the product baseline; it does not claim that inaccessible conversation turns were recovered.

This delivery is planning documentation only. No application, migrations, infrastructure, dependencies, database or external integrations are authorized for execution here. Claude Code is the intended subsequent implementation agent. Implementation remains subject to foundational review and phase approval.

## Vision and scope

Apply enterprise CRM principles to an individual's career. Companies are accounts; people are private individual identities; contacts are professional relationships; opportunities are possible roles; applications are actual pursuits; compensation provides potential value; accepted offers represent successful outcomes. Users can build relationships without applying for a role.

The target architecture includes platform management, shared organizational data, private CRM, career transactions, engagement, integrations, intelligence, automation, billing and governance. Do not collapse it into a conventional application tracker. Do not create employer or recruiter account types in the initial release: recruiters, hiring managers and agencies are CRM entities. Platform administrative identities are separately authorized operational roles, not employer-facing product accounts.

## Architectural boundary

The governing principle is: **share organizational identities; isolate relationships, recruitment activity, communications and career intelligence.** Only verified, appropriately sourced public organizational information may be shared. People, individual work emails, profiles, affiliations, preferences, applications, compensation, documents, communications, AI records, embeddings and integration connections stay private even when independently entered by several subscribers.

```mermaid
flowchart TB
  Platform[Seekers platform]
  Platform --> Shared[Verified shared company directory]
  Platform --> A[Tenant A private career CRM]
  Platform --> B[Tenant B private career CRM]
  A -->|references approved identity| Shared
  B -->|references approved identity| Shared
  A --> AP[Private people contacts applications intelligence]
  B --> BP[Independent private people contacts applications intelligence]
```

Each registrant receives a personal tenant. Subscription identity controls entitlements and must remain separate from tenant ownership. Upgrades, cancellation and renewal do not replace tenant identity or silently delete data.

## Delivery shape and decisions

Vue 3 is selected. PostgreSQL and native UUID-based identifiers, composite tenant foreign keys and RLS are required. UUIDv7 is the preferred identifier standard; PostgreSQL 18/native generation is a proposed implementation standard. Begin with a modular monolith, as directed by the source; retain its decision-register status as proposed architecture pending review. Domain schemas, NestJS, Drizzle, pgvector, Redis/BullMQ and S3-compatible storage remain proposed choices. Authentication, hosting, billing provider, pricing, retention, moderation detail and final MVP scope remain open.

## Dependencies and guidance

Read [product requirements](01-product-requirements.md), [system architecture](02-system-architecture.md), [database architecture](03-database-architecture.md), [physical design](06-postgresql-schema-design.md) and [implementation phases](23-implementation-phases.md). Preserve explicit requirements when elaborating a proposal; record meaningful changes in the decision register. Planning documents describe intended behavior; implementation evidence belongs in milestone documentation after execution.

## Acceptance and outstanding decisions

The package must preserve every master-specification requirement, classify decisions honestly, describe the shared/private boundary and provide traceable phase acceptance criteria. Every file must be substantive and linked. The product baseline is ready for review, not proof of a working or secure product. Brand colors—deep charcoal, emerald green and white—are proposed; trademark/domain availability and final identity remain unverified. Final MVP boundaries and provider choices require review before affected implementation.
