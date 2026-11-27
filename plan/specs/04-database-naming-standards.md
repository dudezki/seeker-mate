# Seekers Database Engineering Standard — SDBES

## Purpose and scope

SDBES governs database identifiers, types, constraints, audit behavior and migration review. Apply it to all approved PostgreSQL schemas, including future AI, integration and commercial entities. It is a planning standard; code blocks here are documentation, not executed migrations.

## Naming rules

All identifiers use lowercase snake_case. Database: seekers_db. Schema: singular domain namespace such as crm or directory; do not use global. Tables: plural descriptive nouns. Primary entity identifier: id. Foreign keys: role-specific referenced entity plus _id, such as person_id, employer_company_id, parent_company_id and preferred_branch_id. Boolean names start is_, has_ or can_. Actual event timestamps end _at; calendar dates end _date.

| Object | Pattern | Example |
| --- | --- | --- |
| Primary key constraint | pk_{table} | pk_people |
| Foreign key constraint | fk_{table}_{reference} | fk_contacts_person |
| Unique constraint | uq_{table}_{columns} | uq_contacts_tenant_person |
| Index | idx_{table}_{columns} | idx_contacts_tenant_followup |
| Check constraint | chk_{table}_{condition} | chk_offers_salary_range |
| RLS policy | rls_{table}_{purpose} | rls_contacts_tenant_isolation |
| Trigger | trg_{table}_{action} | trg_contacts_updated_at |
| Function | verb_noun or established context name | get_tenant_context; current_tenant_id |
| View | vw_{description} | vw_application_summary |
| Materialized view | mv_{description} | mv_career_analytics |

Junction names combine descriptive entities, such as application_contacts. Do not use tbl_ prefixes, CamelCase, PascalCase or ambiguous ref_id fields. Schema-qualify references in migrations. Explicitly name constraints. Use deterministic documented abbreviations when names approach the target PostgreSQL identifier limit; check collisions and the actual server limit before migration generation.

## Identity and relationship standard

Use native UUID values for independently addressable entities. Preferred PostgreSQL 18 reference pattern: `id UUID NOT NULL DEFAULT uuidv7()` and named PRIMARY KEY(id). PostgreSQL 18/native UUIDv7 is proposed standard and requires environment approval/verification. If native generation is unavailable, prefer reviewed application UUIDv7; UUIDv4 via gen_random_uuid() is only an explicitly approved documented fallback. Never silently downgrade or store UUIDs in VARCHAR. Foreign keys use UUID and copy the referenced identity; do not generate independent foreign-key values.

UUIDv7 reveals approximate creation time and is neither a secret nor access control. Pure association tables may have documented composite primary keys; include tenant_id where they reference tenant-owned entities. This exception does not permit integer/text entity identifiers or UUID-only ownership references.

Required tenant FK pattern: foreign key(tenant_id,person_id) references crm.people(tenant_id,id), supported by unique(tenant_id,id) on the parent. Shared company FKs can reference directory.companies(id), while branch selections enforce matching company with a composite key. Use ON DELETE RESTRICT by default for durable business relationships; justify every cascade or SET NULL.

## Type contract

| Category | Type |
| --- | --- |
| Entity and foreign identifiers | UUID |
| Short/full names | VARCHAR(150) / VARCHAR(255), with source-specific first/last name limits where defined |
| Email/phone | VARCHAR(254) / VARCHAR(32) |
| URL/description | TEXT |
| Boolean | BOOLEAN |
| Money/currency/country | NUMERIC(19,4) / CHAR(3) / CHAR(2) |
| Percentage/score/order | NUMERIC(5,2) / SMALLINT / INTEGER |
| Counter/file size | BIGINT |
| Date/time/event timestamp | DATE / TIME / TIMESTAMPTZ |
| Metadata/IP address | JSONB / INET |
| Approved embeddings | VECTOR(n), dimension tied to model/version |

Normalize relationships rather than burying them in JSONB. Monetary amounts never use floating point. Define percentage/score ranges explicitly, including NULL semantics; contact scores if present are 0–100. Store event times in UTC and render the user's chosen timezone. Do not treat a local calendar date as an instant.

## Column order and audit

Order columns: primary identity, tenant ownership, FKs, business attributes, classifications, control flags, justified metadata, audit columns, optional soft deletion, constraints. Apply created_by/updated_by and deleted_by only where useful and with deliberate attribution behavior. created_at/updated_at use non-null TIMESTAMPTZ defaults where appropriate. Maintain updated_at with a named tested trigger such as platform.set_updated_at(); column names alone do not update automatically. Use deleted_at rather than duplicating deleted state in is_deleted.

## Index and migration review

Document expected queries. Tenant-scoped indexes normally lead with tenant_id; partial predicates may cover active records. Do not duplicate PK/unique indexes. Deliberately index FK referencing columns according to access/deletion paths. Choose GIN/GiST/HNSW only for approved, supported and measured query requirements. All tenant-owned tables require RLS before runtime grants. Separate migration roles and application roles.

## Acceptance, dependencies and outstanding decisions

Schema review checks every name, native type, explicit constraint, composite ownership key, delete action, policy, index and timestamp mechanism. Tests include NULL/optional relationships, invalid ranges, cross-tenant references, migration upgrades and restore. See [database architecture](03-database-architecture.md), [physical design](06-postgresql-schema-design.md) and [security](08-security-and-rls.md). Exact version/generator, approved identifier abbreviation convention, soft-delete reuse behavior and deferred-table timing remain recorded implementation decisions.
