# Security audit protocol (planning baseline)

Status: protocol only. No audit has been performed. Source: plan/specs/08, 21; CLAUDE.md rules 7-9, 15, 18-20.

## When
Each phase exit; any change to auth, RLS, roles, storage, integrations, AI or billing; before real subscriber data is used.

## Checklist (record Evidence or NOT VERIFIED per item)
**Identity/access** — server-side authn on every route; current membership checked per request; role/entitlement enforced server-side; no client-supplied tenant authority; IDOR probes with guessed UUIDs; session/recovery review once provider is chosen.
**Database** — runtime role not owner/superuser/BYPASSRLS; RLS enabled+forced+policy on all tenant tables; composite tenant FKs; tenant_id immutable; transaction-local context; pool-leak tests; migration role separated; backups tested.
**Data boundaries** — no global people/emails/affiliations; private->shared promotion only via moderated submission; search/cache/queue/storage/embeddings tenant-private; exports tenant-scoped.
**Secrets** — none in repo/history/logs/URLs; provider tokens encrypted; rotation/revocation path; secret scan clean.
**Input/output** — schema validation, parameterized SQL, upload type/size/AV policy, output encoding (XSS), CSRF/CORS/headers, rate limits, safe error messages.
**AI/automation** — email/doc content treated as untrusted (prompt injection); tool access tenant-scoped; human approval for external actions; no cross-tenant retrieval; usage/audit records.
**Supply chain** — lockfile, dependency audit, license review, pinned CI actions, no unapproved paid services.
**Privacy** — retention periods (outstanding decision), export/deletion, provenance and licensing of public data.
**Logging** — tenant-scoped audit events vs platform logs (ADR-P09); no PII/secrets in logs.

## Output
Findings table (severity, location, scenario, fix, status), tools run/absent, scope and method. Save under docs/milestones/ without secrets. Wording: "no findings in scope X by method Y", never "secure".
