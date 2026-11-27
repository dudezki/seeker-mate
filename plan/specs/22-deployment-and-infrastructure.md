# Deployment and infrastructure

## Purpose, scope and authority

Plan operation of a container-compatible modular monolith with one PostgreSQL database, without provisioning infrastructure. Hosting, authentication and billing providers remain outstanding. PostgreSQL 18/native UUIDv7, Redis/BullMQ, pgvector and S3-compatible storage retain their proposed statuses; do not install or purchase them on the basis of this plan. No deployment, dependency installation, production database or cloud resource is authorized in the current documentation task.

## Proposed topology and boundaries

```mermaid
flowchart LR
    U[Job seeker browser] -->|TLS| E[Application entry point]
    E --> V[Vue 3 frontend]
    E --> A[Modular REST backend]
    A -->|Restricted runtime role| P[(seekers_db)]
    A --> O[Private object storage when enabled]
    A --> Q[Queue/cache when justified]
    Q --> W[Authorized workers]
    W -->|Tenant-scoped transactions| P
    W --> X[Approved external providers]
    M[Restricted migration process] -->|Separate migration role| P
    P --> B[Restricted backups]
```

The topology is a logical proposal, not a provider commitment. Initial deployment units may be frontend hosting, backend process and scheduled/background worker only when required. Preserve code module boundaries without prematurely splitting services. Production PostgreSQL is not directly reachable from the browser. Restrict database, cache, queue and object-storage network access to authorized services/operators. Every external connection uses approved transport security and credential handling.

## Environment and configuration contracts

Separate development, automated test, staging and production credentials/data. Local development must use synthetic data. Document supported OS/runtime/database versions and verified setup commands after stack approval. Do not invent commands or claim reproducibility before the implementation exists.

Proposed configuration categories: database runtime connection, migration connection, public application origin, authentication issuer/session secrets, private storage endpoint/bucket, queue/cache connections, provider client IDs/secrets, webhook verification material, encryption-key references and observability destinations. Name actual variables in implementation documentation only after selection. Secrets never enter browser bundles, source control, screenshots, sample payloads or logs. Supply an example configuration with names and safe placeholders, not working credentials.

Runtime database role is non-owner, non-superuser and cannot bypass RLS. Migration credentials belong only to a restricted deployment job and are not loaded by ordinary application/worker processes. Directory moderation and support operations require narrowly scoped authorization, not general private-data access. Tenant IDs remain security context, not commercial subscription IDs.

## Schema, extensions and deployment sequencing

Approve exact PostgreSQL version and extension compatibility before provisioning. Native UUIDv7 availability, ORM migration behavior, pgvector support and connection-pool transaction behavior must be verified against the chosen environment. Do not silently downgrade to UUIDv4 or disable RLS to accommodate a provider.

Use version-controlled, dependency-ordered migrations. Apply schema and compatible additive changes before switching application behavior; backfill in bounded batches with explicit ownership safeguards. Validate constraints and policies before enabling new code paths. Destructive changes require an approved compatibility/removal plan and backup/recovery evidence. Never run uncontrolled schema synchronization against production.

A proposed release sequence is: verify artifact → stage migration → health/readiness checks → deploy compatible application/worker version → exercise tenant-isolation smoke checks → monitor → record evidence. Rollback application code only when schema/data compatibility permits; otherwise use a reviewed forward fix. Database rollback is not assumed safe for destructive or data-changing migrations.

## Storage, caches, jobs and observability

Private object storage uses opaque tenant-scoped keys and authorized short-lived downloads. Keep metadata and file lifecycle aligned; quarantined/failed uploads must not appear as usable documents. Cache keys, queue messages, worker context and search/vector indexes must preserve tenant scope. Prefer disabling an optional feature during failure to falling back to unscoped access.

Log request/correlation ID, operation, outcome and minimal tenant/actor identifiers appropriate to retention policy. Exclude raw email bodies, resumes, prompts, tokens, salary negotiations and document contents. Metrics cover latency/errors, database/pool pressure, job failures/backlog, provider limits and storage failures. Alert ownership and notification destinations require explicit approval; this task sends no operational notifications.

## Backup, restore and retention

Define recovery point/time objectives, backup cadence, encryption/access controls, retention and restore ownership before commercial launch. Recovery tests must restore into an isolated environment and reconcile database references with object versions, integration state, embeddings and pending jobs. Ensure replayed jobs cannot send duplicate external messages after restore.

Account deletion is a controlled workflow: authorize request; export where required; stop automations and jobs; revoke integration tokens; remove eligible relational/private storage/vector/cache/index data; retain only permitted audit/billing evidence; record backup-expiry handling. Subscription cancellation alone never initiates this workflow. Retention periods and lawful exceptions are unresolved product/privacy decisions, not defaults chosen here.

## Operational runbooks and acceptance

Before release, document startup/shutdown, secrets rotation, migration failure, database outage, stuck jobs, provider revocation, directory merge recovery, object-storage failure and suspected tenant leak. A suspected isolation incident requires containment of affected paths, evidence preservation and scoped investigation; unrestricted privileged access is not a routine recovery technique.

Acceptance requires verified deployment/rollback or forward-fix rehearsal, healthy isolated staging, runtime-role isolation checks, successful backup restore, no exposed secrets, alert ownership and accountable incident/deletion procedures. Availability and disaster-recovery claims must be supported by executed drills. Production readiness remains unassessed until these checks occur.

## Outstanding decisions and references

Resolve hosting/region, provider/version compatibility, domain/TLS ownership, CI/CD service, authentication, object/queue/cache providers, paid costs, RPO/RTO, data residency and retention. Related: [architecture](02-system-architecture.md), [database architecture](03-database-architecture.md), [RLS](08-security-and-rls.md), [integrations](17-external-integrations.md), [billing](18-subscriptions-and-billing.md), [quality](21-testing-and-quality.md).
