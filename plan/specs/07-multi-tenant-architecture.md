# Multi-tenant architecture

## Purpose and required boundaries

A tenant is the data ownership and security boundary. A subscription is the commercial entitlement boundary. Each registered job seeker initially receives a private personal tenant. Tenant membership supports future expansion without requiring collaborative workspaces in the MVP. Employer/recruiter account types are excluded from the initial release. The same individual may be represented separately in multiple subscribers' private CRM records; do not globalize that identity.

## Ownership map

Shared approved company identities, branches, domains, aliases, public relationships and standardized reference data are platform-managed. Private tenant profiles, people/contact details and affiliations, opportunities/applications, interviews/assessments/offers, communications/documents/tasks, integrations, AI/embeddings and automations are isolated. Platform/billing/governance tables require explicit classification: some contain shared catalogs, some user-scoped records, some tenant records and some restricted operational data.

```mermaid
sequenceDiagram
  participant UI as Subscriber UI
  participant API as API boundary
  participant Access as Authentication and tenancy
  participant DB as PostgreSQL transaction
  UI->>API: Authenticated request and requested tenant
  API->>Access: Validate identity, membership and action
  Access-->>API: Authorized tenant and capabilities
  API->>DB: Begin transaction on one connection
  API->>DB: Parameterized transaction-local tenant context
  API->>DB: Authorized domain query or command
  DB-->>API: RLS-filtered results or constraint rejection
  API->>DB: Commit or rollback
  API-->>UI: Scoped response and request identifier
```

A tenant ID in a route, header or JWT claim is a selection hint, not sufficient authorization. Validate current membership and required action permissions server-side. Define session revocation/cache freshness to prevent removed members retaining access. The membership lookup itself needs a restricted identity bootstrap path; do not make membership validation depend on a tenant context accepted unverified from the caller.

## Relational model and cross-resource consistency

Use platform.tenants and platform.tenant_members. All tenant-owned records carry tenant_id and relevant unique(tenant_id,id) keys. Tenant child references include tenant_id. Native UUIDs do not remove that need. Global reference FKs remain ordinary UUID relationships. Branch selection additionally agrees with the resolved company; pipeline selection additionally agrees with pipeline and tenant. See [physical schema](06-postgresql-schema-design.md).

Tenant ownership is immutable through ordinary edits. Cross-tenant transfer is not an implicit update operation. Directory company resolution changes shared identity linkage within one tenant while preserving private record identity and history. Two tenant profiles may point to one shared company without exposing each other's existence.

## Commercial and lifecycle behavior

Subscription activation, upgrade, downgrade, cancellation, renewal and provider migration must not create a new tenant. Check feature entitlement server-side after authorization, not as a substitute for authorization. Define over-limit behavior explicitly without silently deleting records. Account deletion is distinct from subscription cancellation and requires a controlled export/revocation/purge workflow.

Provision user, tenant, ownership membership and essential defaults atomically where practical, with retry/idempotency protection. Do not leave duplicate personal tenants after registration retries. No public invitation/collaboration behavior is authorized merely because tenant_members supports future growth.

## Isolation outside SQL

Partition cache keys and invalidate them by tenant. Search/index records and vector queries include enforced tenant constraints. Object metadata and storage paths are tenant-scoped, but a path alone is not authorization: verify metadata before returning short-lived URLs. Queue jobs, outbox records, results, notifications, exports and analytics carry a trusted tenant scope. Workers authorize the job and establish their own transaction-local context; they cannot reuse a previous tenant's connection state.

Tenant switching must cancel or ignore old responses and partition frontend caches. Avoid brief rendering of the previous tenant's private results. Directory search, counts and suggestions must never include private saved/application/offer activity. Logs and operational dashboards must minimize private fields and use restricted access.

## Administrative boundary

Directory moderation authority allows reviewed public organization changes, not blanket private CRM access. Platform support and emergency access require explicit narrow authorization, expiry, purpose and audit. Normal runtime roles never become superuser, table owner or BYPASSRLS. A platform admin label alone cannot authorize tenant-data access.

## Acceptance and unresolved choices

Test two independent tenants plus a multi-membership user, removed membership, missing/invalid context and pooled connection reuse. Test private direct-ID access, associations, counts, search, files, integrations, AI and automations. Confirm shared directory access works for both without revealing private links. Subscription changes preserve tenant IDs and data. Define final subscriber roles, membership revocation timing, provisioning recovery, retention and over-limit policy before implementation. See [security/RLS](08-security-and-rls.md), [billing](18-subscriptions-and-billing.md), [integrations](17-external-integrations.md) and [quality](21-testing-and-quality.md).
