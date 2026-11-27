# Tenant isolation and RLS

Confirmed: tenant privacy, composite tenant foreign keys and RLS. The mechanisms below are proposed implementation requirements subject to review against the selected runtime.

## Request boundary

Authenticate the user, resolve an active membership and verify the requested operation. Never trust a header, route parameter or token claim as sufficient membership proof by itself. Apply authorization to object access and fields, not merely navigation. Tenant selection is explicit for users belonging to several tenants.

## Database boundary

Enable RLS on every tenant-owned table, including joins, audit rows, outbox/jobs and attachment metadata as applicable. Define SELECT/DELETE visibility and INSERT/UPDATE write checks, including WITH CHECK semantics. Tenant identity must not be mutable to escape a policy. Missing or malformed context fails closed; it must not enable a global query.

Use a non-owner runtime role without superuser or BYPASSRLS privileges. Consider FORCE ROW LEVEL SECURITY for owner behavior, and test the selected arrangement. Migration/administrative privileges are restricted and never used for normal requests. RLS does not protect against a compromised privileged server or replace parameterized SQL and application authorization.

Set validated tenant context transaction-locally after authentication/membership checks. All protected queries must use that same transaction/connection. A custom session setting alone is not proof of authorization: code able to issue arbitrary SQL may change it. Document the trust boundary and prevent SQL injection. Never accept arbitrary user SQL.

Connection pooling must not retain context between requests. Exercise commit, rollback, errors, cancellation, retries and worker reuse. Avoid session-wide tenant settings and hidden queries outside the transaction. Check chosen pooler mode and driver behavior before implementation.

## Shared and privileged paths

Directory reads/writes have their own access policy and role design; shared does not mean unrestricted mutation. Reviewer authority does not grant access to private CRM. Any support/administrative access needs an explicit narrowly scoped grant and audit trail; no implicit blanket bypass.

Tenant isolation also applies to caches, search indexes, storage paths, signed URLs, analytics, logs, exports and queue messages. Use tenant-scoped keys, verify metadata before issuing download access, and prevent existence leaks in error messages.

## Required evidence

Test at least two tenants and a multi-tenant user under the actual runtime role. Cover direct queries, cross-tenant FK writes, policy checks on updates, absent context, revoked membership, pooled connection reuse, bulk operations and workers. Verify table-policy coverage in schema checks. Run privileged-role tests separately so their success cannot hide runtime failures.
