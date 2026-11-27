# Security architecture and row-level security

## Purpose, scope and threat model

Protect private career information with authentication, current tenant membership checks, action authorization, PostgreSQL RLS, composite tenant FKs and least privilege. This is a design baseline, not a completed security audit or certification. Threats include guessed IDs, cross-tenant references, privileged runtime roles, stale pool context, private-to-shared data promotion, malicious email/document prompts, stolen provider credentials and unauthorized exports or AI retrieval.

## Required trust boundary

The backend authenticates the user and validates the requested tenant and operation. It establishes authorized context for protected queries on one transaction/connection. Browser-supplied tenant IDs, queue payloads and AI outputs are untrusted. RLS complements server authorization; it does not decide every field-level or business permission.

Separate migration/table-owner roles from the non-owner application role seekers_app. Runtime roles must not be superuser, own protected tables or possess BYPASSRLS. Restrict schema CREATE and function execution grants as appropriate. Review service, job, moderation, backup and support privileges independently. Directory moderator access must not imply private subscriber access.

## Documented RLS reference pattern

The following is a planning example; no SQL is executed by this task. Apply equivalent policies to every tenant-owned table, including associations and tenant-owned governance/billing/job records.

```sql
CREATE OR REPLACE FUNCTION platform.current_tenant_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.tenant_id', TRUE), '')::UUID;
$$;

ALTER TABLE crm.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.contacts FORCE ROW LEVEL SECURITY;

CREATE POLICY rls_contacts_tenant_isolation
ON crm.contacts FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
```

Absent/empty context yields no authorized tenant and must fail closed; malformed UUID context can error and must never enable access. USING governs visible existing rows; WITH CHECK governs inserted/updated rows. Application authorization must also prevent ordinary tenant_id reassignment. Deliberate shared/catalog tables use separate read/write policies and grants; do not copy the tenant policy onto a table without tenant ownership.

```sql
BEGIN;
SELECT set_config('app.tenant_id', $1, TRUE);
-- Parameterized domain queries use this same transaction connection.
COMMIT;
```

Bind the value as a parameter after membership validation; do not interpolate it. The TRUE flag is transaction-local. Rollbacks, exceptions, cancellation and retries must release/rollback the transaction safely. No protected query may escape to a default connection before/after context setup. Verify the chosen ORM/driver/pooler behavior rather than assuming it pins connections.

A custom setting is context, not cryptographic proof. Code capable of arbitrary SQL may set it. Prevent injection and arbitrary subscriber SQL; isolate credentials and routes. RLS cannot protect against a compromised privileged backend. Review views, functions, search_path, SECURITY DEFINER and role inheritance to prevent unintended bypasses.

## Defense beyond row filtering

Composite tenant FKs independently prevent relationships across tenants. RLS does not make a UUID-only FK sufficient. Branch/company and pipeline/stage consistency require their own composite integrity. Catch constraint failures and return safe errors rather than exposing another tenant's existence.

Use encrypted transport, secure session settings and secret management. Never commit credentials or expose integration tokens to the frontend. Store tokens encrypted with controlled key access and rotation/revocation behavior. Validate uploads, render untrusted content safely and issue authorized short-lived downloads. Apply rate limits and dependency scanning appropriate to the deployment.

Partition caches, object metadata, search indexes, vectors, jobs, exports and notifications by tenant. Restrict log access and redact content/tokens. AI retrieval filters apply before returning candidates; private resumes, emails and embeddings never become global intelligence without an independently authorized policy. Prompt content cannot grant tool permissions or directory publication authority.

## Privacy and controlled deletion

Private storage does not establish legal permission to collect or retain third-party personal data. Minimize fields and document purpose/source rights. Retention periods remain unresolved and must be approved before commercial launch. Deletion workflow must cover export, integration revocation, automation/job cancellation, database rows, objects, vectors, caches, indexes, backups and retained audit obligations. Cancellation of billing is not account deletion.

## Mandatory acceptance evidence

Test the actual non-owner runtime role, not only migration/admin connections. With tenants A/B, verify A cannot read/update/delete B's people, contacts, applications or reference B's person/opportunity/document. Verify integration connections, AI embeddings, files, cache results and automation execution remain scoped. Both tenants may reference an approved global company; neither sees unverified submissions or the other's private activity.

Test missing/empty/malformed context, committed and rolled-back transactions, connection reuse after errors/cancellation, worker reuse, revoked membership and role changes. Enumerate all tenant-owned tables to detect absent ENABLE/FORCE/policies and review views/functions/grants. Run permitted positive cases so a blanket denial cannot masquerade as correct isolation. Retain environment, role, migration and actual outcome evidence. No runtime security tests have occurred in this documentation task.

## Dependencies and outstanding decisions

See [tenancy](07-multi-tenant-architecture.md), [physical schema](06-postgresql-schema-design.md), [integrations](17-external-integrations.md), [AI](15-ai-intelligence-engine.md) and [quality](21-testing-and-quality.md). Authentication/session provider, exact grants/bootstrap path, support access, revocation timing, key management, retention and incident ownership must be finalized before affected implementation. Provider and legal choices require explicit review; do not invent compliance guarantees.
