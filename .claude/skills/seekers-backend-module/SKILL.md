---
name: seekers-backend-module
description: Build or review Seekers backend modules, API contracts, validation, authz, jobs (plan/specs/02, 19, 15-18). Modular monolith, TypeScript.
---

# Backend module work

Read `plan/specs/02-system-architecture.md`, `19-api-design.md` and the domain spec. Stack status: Node.js + TypeScript backend is the user default; NestJS, Drizzle, Redis/BullMQ, S3, pgvector are **Proposed** — confirm approval in `plan/DECISIONS.md` before relying on one (ORM must be approved before codegen; evaluate composite FKs, schemas, RLS transactions).

## Rules
- Modular monolith with explicit domain boundaries; modules talk through declared interfaces, not each other's tables.
- Every endpoint: authenticate -> resolve tenant from server-side membership -> authorize action (server-side, entitlement-aware) -> run in one transaction with tenant context -> validate input/output with schemas -> predictable error shape (no stack/SQL leakage).
- Never accept `tenant_id` from the client as authority. Opaque UUIDs in URLs, no PII/secrets/tokens in URLs; slugs are not access control.
- Stage transitions, attempt numbering (ADR-P06) and consolidation run atomically with explicit locking and concurrency tests.
- Queue/job payloads carry tenant context re-verified on execution; AI/automation actions with external effect need human approval unless authorized.
- Idempotency keys for webhooks/billing; encrypted provider tokens; no secret in logs.
- Contract-first: update `docs/api/` and OpenAPI alongside code; breaking changes need a note in `plan/DECISIONS.md`.
- Tests: unit, API integration under the runtime DB role, cross-tenant negatives (see `seekers-tenant-rls`).
