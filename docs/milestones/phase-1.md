# Phase 1 - Platform foundation: status report

Date: 2026-11-27. Status: **implemented, awaiting your review**. Not production-ready; no deployment performed.

## Delivered (implemented, not just planned)
- pnpm workspace: `packages/db` (SQL migrations, Drizzle typed schema, `withContext`), `apps/api` (NestJS 12, Better Auth), `apps/web` (Vue 3, Vite, Tailwind 4, Pinia, Router).
- Migration `0001_platform_foundation.sql`: `auth` + `platform` schemas, uuidv7 PKs, named constraints, composite/RESTRICT FKs, RLS ENABLE+FORCE with policies, `seekers_app` least-privilege grants, `provision_personal_tenant()` SECURITY DEFINER (one personal tenant per user, idempotent, caller must match `app.user_id`).
- API: email+password with required verification, 12-char minimum, explicit rate limits (in-memory), `SessionGuard` deriving tenant from current active membership, `/api/me`, security headers, `Cache-Control: no-store` on `/api/*`.
- Web: shell, sign-in, sign-up, overview, route guard, Pinia session store reset on sign-out, skip link, labelled forms, reduced-motion CSS.

## Evidence (actually run, local PostgreSQL 18.7, Node 22)
| Check | Result |
|---|---|
| `packages/db` isolation suite (15 tests: role hardening, RLS guard query, cross-tenant read/update/insert, missing/malformed context, tenant_id immutability, pool max=1 reuse after commit/rollback/exception, 40 concurrent requests, provisioning) | 15 passed |
| `apps/api` (9 tests: 401 unauth, unverified sign-in blocked, weak password rejected, provisioning + per-user isolation, long-name handling, duplicate sign-up, rate limit 429, headers) | 9 passed |
| `apps/web` store tests (2) + `vue-tsc` + production build | passed |
| Playwright smoke on live API+web: unauth redirect, bad-login alert, sign-up notice, no horizontal scroll at 375px and 1280px | passed; user and tenant rows confirmed in DB |
| Independent audit by `security-auditor` agent (read-only SQL probes + code read) | findings below |

## Audit findings and disposition
| ID | Severity | Finding | Disposition |
|---|---|---|---|
| M1 | Medium | `auth.*` tables have no RLS; `seekers_app` can read password hashes, session and verification tokens | **Open - accepted for Phase 1.** Better Auth needs this access. Planned: separate narrower auth role/connection and token hashing review before real data. Needs your decision |
| M2 | Medium | Tenant context is a settable GUC; any SQL injection as `seekers_app` can spoof it | **Inherent to design**; mitigated by parameterized queries and UUID validation. Combine with M1 fix |
| L1 | Low | Rate limiting not explicit | **Fixed** (explicit, tested). In-memory: needs shared store for multi-instance |
| L2 | Low | No HSTS/no-store | **Fixed** (HSTS in production, no-store on API). CSP not yet set |
| L3 | Low | Auth body size cap unverified | Open |
| L4 | Low | No global error filter | Open (Nest defaults return generic messages; Postgres error leakage untested) |
| S1 | Suspected | Provisioning in an after-create hook is outside the user insert transaction | Partly addressed: overlong name no longer breaks it (truncated); names >255 rejected before insert (tested). A DB failure in the hook could still leave a user without a tenant - guard returns 403. Needs a repair/retry path |
| S2 | Suspected | Sign-up email enumeration | Duplicate sign-up tested to create no second tenant; response status/body not yet assessed |
| S3 | Gap | Production mailer intentionally throws | **Blocked by decision**: email provider not chosen |

Not run: gitleaks, semgrep, dependency audit (tools absent / network). `git grep` found no secrets; `.env.example` holds dev-only placeholders.

## Known limitations and decisions needed
1. Email provider (verification/reset), MFA scope, session lifetime.
2. M1/M2 hardening approach before real subscriber data.
3. ADR-P02..P10 still Pending; ADR-P09/P10 relate to platform logging/credentials, needed by Phase 6.
4. Local dev only: roles/passwords are dev placeholders; test helper resets role passwords on a localhost cluster only.

## Next
Phase 2 (global company directory) needs your approval. Not started.
