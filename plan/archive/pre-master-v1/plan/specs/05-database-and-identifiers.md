# PostgreSQL schema and identifier standards

Confirmed: PostgreSQL, UUIDv7 PK/FK standards and composite tenant foreign keys. This is a design specification, not an executable migration.

## Identifier rules

Use PostgreSQL native uuid storage for entity primary identifiers and foreign-key identifiers. Generate entity IDs as UUIDv7 using a reviewed implementation supported by the selected PostgreSQL/runtime version. Pin and test that choice before implementation; availability is not assumed. Do not use integer sequences or text UUID storage as substitutes without an approved revision.

Foreign keys copy an existing parent's UUID; do not generate new UUIDs for a reference. Validate UUID shape and version where appropriate for newly generated entity IDs. UUIDv7 encodes time-related information and is not a secret, authorization token, guaranteed insertion order or replacement for created_at. Define UTC timestamps and stable pagination tie-breakers separately.

## Proposed relational shapes

- tenants: id UUIDv7 PK.
- users: id UUIDv7 PK; authentication provider identity stored separately if used.
- memberships: id UUIDv7 PK; tenant_id FK; user_id FK; unique(tenant_id, user_id).
- directory_companies: id UUIDv7 PK; shared approved facts.
- tenant_companies: id UUIDv7 PK; tenant_id FK; directory_company_id FK to shared company; unique(tenant_id, id).
- CRM child: id UUIDv7 PK; tenant_id FK; tenant_company_id UUID; unique(tenant_id, id); foreign key (tenant_id, tenant_company_id) references tenant_companies(tenant_id, id).

These names and entities are illustrative proposals, not recovered naming decisions. UUIDv7 entity primary keys coexist with composite unique ownership keys. Join-table cardinalities and whether they require surrogate IDs must be finalized against the missing historical standard; do not silently introduce composite non-UUID entity primary keys.

## Tenant reference invariants

Tenant-owned references must include tenant_id in the FK and reference a matching unique constraint. A UUID-only FK to a tenant-owned parent is forbidden even if IDs are globally unique. Shared-company and global-user references are distinct: they do not pretend the global parent has a tenant_id. When assigning a user to a tenant record, enforce an applicable membership reference such as (tenant_id, assigned_user_id) to memberships(tenant_id, user_id), plus role rules.

For nullable optional relationships, choose null semantics deliberately: tenant_id remains non-null and absence of the relationship must not admit a partially specified reference. Reject tenant reassignment through ordinary updates. Index tenant-scoped lookups and referencing columns based on measured query plans. Constraints must cover nested writes, imports and maintenance paths.

## Migrations and deletion

Migration role and application role are separate. Stage schema changes with compatibility and rollback/forward-fix plans. Specify FK deletion behavior per relationship; avoid broad cascades across shared and private domains. Rehearse restores and migrations on isolated data before release. No SQL has been run in this documentation delivery.
