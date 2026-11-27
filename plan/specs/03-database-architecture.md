# Database architecture

## Purpose and baseline

Use a normalized PostgreSQL relational source of truth. Initially use one database, `seekers_db`, with domain-oriented logical schemas. PostgreSQL is required; PostgreSQL 18 with native UUIDv7 and the domain-schema layout are proposed standards pending recorded review. pgvector is proposed for the later AI phase, not an immediate installation requirement. Schemas organize ownership and grants; they do not independently isolate tenants.

## Ownership classes and namespaces

| Schema | Content | Access classification |
| --- | --- | --- |
| platform | Users, profiles, tenants, members, preferences, settings | Restricted; user/tenant-aware policies |
| directory | Companies, branches, domains, aliases, public relationships | Approved organizational facts shared; controlled writes |
| reference | Industry/geography/currency/job classifications | Shared controlled lookup data |
| crm | Tenant companies, people, contacts, affiliations, tags/custom fields | Tenant private |
| career | Opportunities, applications, pipelines, interviews, assessments, offers | Tenant private |
| engagement | Unified activity, communications, documents, tasks and reminders | Tenant private |
| integration | Provider catalog plus private connections/credentials/sync | Catalog restricted/shared by explicit policy; connection data private |
| intelligence | Model/provider catalog plus private AI/automation records | No private cross-tenant retrieval |
| billing | Plans/features plus subscriptions, payments and usage | Restricted commercial administration and authorized subscriber views |
| governance | Moderation/provenance, audit, security, export and deletion | Mixed restricted ownership with explicit policies per entity |

Do not assume all rows in a schema have identical visibility. Catalogs and tenant records can coexist only with explicit grants, API output contracts and policy coverage. Individual people, emails, profiles and affiliations are never global catalog data.

## Entity hierarchy

Level 0 is platform ownership and billing. Level 1 is shared directory/reference data. Level 2 is private CRM master entities. Level 3 is private career transactions. Level 4 is engagement. Level 5 is integration. Level 6 is intelligence/automation. Level 7 is governance. The complete target inventory and per-entity columns are maintained in [physical schema design](06-postgresql-schema-design.md); scope and timing are maintained in [implementation phases](23-implementation-phases.md). Deferred tables must not be scaffolded merely because their names appear in the target model.

## Required relational invariants

Entity identifiers are native UUID values, preferably UUIDv7. Every tenant-owned row has non-null tenant_id referencing platform.tenants. Tenant-owned parents expose unique(tenant_id,id). Child references to tenant-owned parents include tenant_id; a globally unique id alone cannot enforce matching ownership. Shared-company references use ordinary UUID FKs. A preferred branch additionally enforces company consistency using (company_id,branch_id) against a composite branch key.

Applications reference opportunities from the same tenant and stages from the selected pipeline and tenant. People/contacts are distinct: one tenant person has zero or one contact, multiple communication details and many historical company affiliations. Opportunities can exist without applications. One activity can reference several domain objects through explicit constrained associations.

## Data types, timestamps and indexes

Follow [SDBES](04-database-naming-standards.md): exact NUMERIC(19,4) money, explicit currency, TIMESTAMPTZ actual events, DATE calendar dates, bounded names and codes, JSONB only for genuine metadata/provider payloads. Preserve source values where normalization may be lossy, but do not duplicate a second mutable truth. Server/database event-time convention is UTC; display the subscriber's timezone.

Mutable entities use created_at/updated_at and a defined timestamp trigger or equivalent tested mechanism; PostgreSQL does not infer update semantics from the column name. Choose soft-deletion fields only where justified. Define uniqueness, search and restoration behavior for soft-deleted rows rather than adding conflicting is_deleted state.

Index tenant-scoped lookups with tenant_id leading where query patterns warrant it. PK/unique constraints supply their own indexes; referencing foreign keys need deliberate indexing. Use partial indexes for active follow-ups or pending work where justified. Full-text, JSONB and vector indexes require measured queries and approved feature demand. Global domain uniqueness is not assumed to prove company identity.

## Deletion, migrations and security

Default RESTRICT for ownership and durable business references, including tenant-business records, shared company-private profiles, person-contact, opportunity-application and application-history. Controlled purging resolves dependents explicitly. Pure association rows may cascade when their lifecycle is truly subordinate. Optional attribution may SET NULL without nulling tenant ownership. Never use an unrestricted tenant cascade as account deletion.

Sequence schemas/roles/helpers, reference/platform ownership, shared directory, private CRM, career, engagement and later domains before enabling application use. Add constraints, indexes, RLS, grants and seed data in dependency order; do not release partially isolated tables. Version every migration and rehearse upgrades on representative isolated data. Review views, functions and SECURITY DEFINER/search_path behavior. Separate migration owner and non-owner runtime role.

## Acceptance and unresolved decisions

Physical design must account for every MVP entity, FK, deletion behavior, index, policy and migration dependency. Tests must verify UUID generation, branch/pipeline consistency, composite FKs, RLS under actual runtime privileges, missing context and pool reuse. Backup restore must be rehearsed before release. No database has been created or SQL executed by this planning task.

Resolve PostgreSQL/runtime version support, UUID generator/fallback approval, provisional-company schema, application-attempt identity, retention periods and exact MVP inventory. These choices must be recorded, not inferred from examples. See [ER model](05-entity-relationship-model.md), [RLS](08-security-and-rls.md) and [quality](21-testing-and-quality.md).
