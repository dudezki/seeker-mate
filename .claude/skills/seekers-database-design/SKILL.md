---
name: seekers-database-design
description: Design or review Seekers PostgreSQL schema, migrations and constraints against SDBES (plan/specs/03-06). Use for any table, column, index, FK, trigger or migration work.
---

# Seekers database design

Read first: `plan/specs/04-database-naming-standards.md`, `03-database-architecture.md`, `05-entity-relationship-model.md`, then the domain spec (09-14) and the relevant part of `06-postgresql-schema-design.md` (large: grep, don't read whole).

## Checklist for every table
1. Lowercase snake_case; singular domain schema (`crm`, `directory`, `platform`...); plural table name; never schema `global`.
2. `id UUID NOT NULL DEFAULT uuidv7()` with named `pk_{table}`. PostgreSQL 18 uuidv7() is *proposed*; confirm environment version. Never silently fall back to UUIDv4; never VARCHAR UUIDs.
3. Tenant-owned: `tenant_id UUID NOT NULL`, `unique(tenant_id,id)` on the parent, and **composite FKs** `(tenant_id, x_id) -> parent(tenant_id,id)` for every tenant-owned relation. Pure association tables may use composite PKs and must include `tenant_id`.
4. Name every constraint/index/policy/trigger by the SDBES patterns (`pk_`, `fk_`, `uq_`, `idx_`, `chk_`, `rls_`, `trg_`). Schema-qualify references. Check identifier length (63 bytes).
5. FK default `ON DELETE RESTRICT`; justify any CASCADE / SET NULL in the migration comment.
6. Money = NUMERIC with currency reference; events `*_at TIMESTAMPTZ` (UTC); dates `*_date`; booleans `is_/has_/can_`.
7. Prefer reference tables / junctions over hardcoded enums and unchecked polymorphic pointers.
8. Archive via soft-delete while preserving business uniqueness (ADR-P08); hard delete is a controlled process.
9. Index every FK and each tenant-scoped list/search access path; lead with `tenant_id`.
10. Enable + FORCE RLS on every tenant-owned table in the same migration (see `seekers-tenant-rls`).

## Migration rules
Version-controlled, forward-only, reviewed, run by the migration/owner role only (never `seekers_app`). Each migration: purpose, rollback/forward-fix plan, lock impact, data backfill notes. Test on an isolated database, never shared data.

## Hard prohibitions
Global people/emails/affiliations/recruiter profiles; private CRM data in `directory` schema; tenant ownership coupled to subscription state; silently accepting a Proposed ADR as approved (record in `plan/DECISIONS.md`).
