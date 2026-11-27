---
name: seekers-tenant-rls
description: Implement and test PostgreSQL RLS, trusted tenant context, DB roles and cross-tenant negative tests for Seekers (plan/specs/07, 08, 21).
---

# Tenant isolation and RLS

Read `plan/specs/07-multi-tenant-architecture.md`, `08-security-and-rls.md`, `21-testing-and-quality.md`.

## Model
- Roles: migration/owner role separate from runtime `seekers_app` (NOLOGIN-style least privilege): not superuser, not table owner, no BYPASSRLS, no schema CREATE.
- Backend authenticates the user, checks **current** membership, then sets tenant context **transaction-locally**: `SELECT set_config('app.tenant_id', $1, true)` inside the transaction. Never `SET` session-wide; never trust browser/queue/AI-supplied tenant IDs.
- Every tenant-owned table: `ENABLE` + `FORCE ROW LEVEL SECURITY`, policy `rls_{table}_tenant_isolation FOR ALL TO seekers_app USING (tenant_id = platform.current_tenant_id()) WITH CHECK (same)`. Missing/malformed context => zero rows, never an error that leaks.
- `tenant_id` is immutable (trigger rejects reassignment).
- Platform/moderation/support/job roles are reviewed separately; directory moderator != access to private subscriber data.

## Required tests (run as the real runtime role, with actual evidence)
1. Tenant A cannot SELECT/INSERT/UPDATE/DELETE tenant B rows, including via association tables and composite-FK probes.
2. No tenant context => empty result; malformed UUID => safe failure.
3. Pool reuse A then B on the same physical connection; repeat after commit, rollback, exception, cancel, timeout. No setting survives.
4. Concurrent requests with distinct tenants; worker/job retries.
5. Revoked membership / reduced role honoured for new work.
6. Subscription change never changes tenant ownership or deletes data.
7. Guard test: every table with `tenant_id` has RLS enabled+forced and a policy (query `pg_class`/`pg_policy`).
Tests must prove `seekers_app` is not owner/superuser/BYPASSRLS. Never claim a test passed without output.

Local DB for tests: Docker `postgres:18` (verify tag/availability first; sandbox psql is 16, which lacks uuidv7()).
