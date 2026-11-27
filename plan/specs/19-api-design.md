# API design

## Purpose, scope and authority

Define a versioned REST boundary for the modular monolith and its Vue 3 client. The master specification requires authentication, tenant authorization, validation, consistent responses, pagination, filtering, sorting, search, rate limiting, correlation IDs, auditability, appropriate idempotency and OpenAPI documentation. `/api/v1/` and all concrete request/response contracts below are **proposed**, pending review. This document does not authorize implementation or choose an authentication provider.

## Architecture and authorization

The request path is authentication → active membership resolution → capability/entitlement authorization → validated command/query → transaction-local tenant context → domain service/repository → response allowlist. The browser may select a tenant but cannot establish trusted membership. Normal CRM endpoints operate on the authenticated subscriber's personal tenant initially. Tenant-scoped identifiers in nested payloads undergo the same authorization and composite-reference checks as top-level IDs.

Do not accept `tenant_id`, audit actor IDs, verification state, entitlement grants or privileged directory fields as client-writable properties. Unknown or forbidden write fields produce validation errors rather than mass assignment. Directory reads return approved organizational facts only. Shared reads cannot expose subscriber save counts, applications, contacts or private submissions. Platform moderation uses separately authorized endpoints and capabilities; it does not confer private CRM access.

## Proposed resource contracts

| Resource/operation | Contract and business rule |
|---|---|
| `GET /directory/companies` | Approved directory search; allowlisted filters; no private annotations from other tenants |
| `GET /directory/companies/:id` | Organizational identity and permitted provenance summary |
| `GET /directory/companies/:id/branches` | Approved branches belonging to the company |
| `POST /directory/company-submissions` | Restricted proposal containing public facts only; does not publish |
| `GET, POST /crm/companies` | List/create private resolved or provisional profiles; no automatic global write |
| `GET, PATCH /crm/companies/:id` | Private fields only; company resolution is a separate reviewed operation |
| `GET, POST /crm/people` | Private identities; no global people search |
| `GET, PATCH /crm/people/:id` | Private profile and explicit email/phone/profile subresources |
| `GET, POST /crm/contacts` | A professional relationship to an existing private person; one per person/tenant |
| `GET, POST /career/opportunities` | Private openings with multiple source/contact associations |
| `GET, POST /career/applications` | Application attempt references a same-tenant opportunity, pipeline and stage |
| `GET /career/pipelines` | Tenant-configured stage definitions and ordering |
| `POST /career/applications/:id/transitions` | Validated atomic stage change and immutable transition history |
| `GET /engagement/activities` | Authorized unified timeline, with allowlisted entity filters |
| `GET, POST /engagement/tasks` | Private manual work; reminder delivery has a separate lifecycle |

List base paths above are relative to proposed `/api/v1`. Deferred document, interview, integration, AI, automation and billing APIs follow their domain specifications and require separately approved OpenAPI contracts before implementation.

### Representative payloads

```json
{
  "person_id": "<existing-person-uuid>",
  "relationship_score": 75,
  "role_ids": ["<existing-private-role-uuid>"],
  "next_followup_at": "2026-12-01T01:00:00Z"
}
```

A proposed `POST /crm/contacts` request above returns `201` and an allowlisted contact representation; duplicate `(tenant_id, person_id)` returns a recoverable `409` with no foreign-tenant details. UUID placeholders are explanatory and are not valid fixtures.

```json
{
  "to_stage_id": "<existing-stage-uuid>",
  "expected_version": 4,
  "reason": "Invited to screening"
}
```

A transition command validates stage ownership, selected pipeline, active stage, permission and expected version; updates the application and appends history within one transaction. The actor and transition time come from the server. A conflicting version returns `409` and requires refreshing; a retry with the same idempotency key returns the original outcome rather than a second history entry. `expected_version` is the proposed API representation of `career.applications.lock_version` in the physical design. Compare it under lock, increment lock_version on a successful transition and store that value in application_stage_history.application_version. Return the new version in the response. The entire proposal still requires approval.

## Responses, errors and pagination

Proposed success shape: `{"data": <object-or-list>, "meta": {"request_id": "...", "next_cursor": null}}`. Proposed error shape: `{"error": {"code": "validation_failed", "message": "Review the highlighted fields.", "fields": [{"field": "relationship_score", "code": "out_of_range"}], "request_id": "..."}}`. Never include SQL, credentials, internal paths or raw provider responses.

Use `400` for malformed requests, `401` for unauthenticated access, `403` for capability denial where existence disclosure is permitted, `404` for inaccessible object lookup, `409` for stale/duplicate/conflicting commands, `422` for domain validation, `429` for rate limiting and `503` for recoverable service failure. These mappings are proposed; select and enforce one consistent distinction between `400` and `422` in OpenAPI.

Proposed collection parameters: `limit` default 25/max 100, opaque `cursor`, `q`, and allowlisted `sort`. These limits require scale review. Cursors bind to tenant, filter and sort context and are rejected when mismatched. Use deterministic sort plus ID tie-breaker; never use approximate UUID creation order as business event order. Counts are omitted by default or computed within authorized scope. No raw column names or SQL fragments are accepted as sort/filter expressions.

## Async, retries and external effects

Mutations with consequential external effects use tenant/actor/operation-scoped idempotency keys bound to a payload hash. Reuse with different content fails. Define retention and replay behavior before enabling the command. Return `202` only after durable acceptance and expose an authorized job-status resource. The job records actor, tenant, operation, status, attempts and result reference; detailed schemas belong to their domain specification. Polling and downloads recheck permission; cancellation and retries cannot change tenant. Retain minimal errors without sensitive provider payloads.

## Dependencies and implementation guidance

Publish OpenAPI schemas for request fields, formats, nullable values, response envelopes, errors, auth requirements, rate limits and examples. Generate client types only after contract approval. Use domain services rather than controllers for business invariants. Database constraints and RLS remain mandatory even when API tests pass. Define cookie/CSRF versus token handling after authentication selection; neither is silently selected here.

## Acceptance criteria

Contract tests cover valid and invalid requests, forbidden fields, pagination stability, stale updates, duplicate transition replay, tenant switching and missing context. Nested foreign-tenant IDs fail. An API error cannot reveal another subscriber's record or activity. Ordinary subscribers cannot publish companies. OpenAPI and actual behavior agree, with documented compatibility/deprecation policy before a breaking change.

## Outstanding decisions and references

Resolve authentication/session transport, concurrency token storage, limits, idempotency retention, exact filtering, deletion contracts and error mapping. Related: [physical schema](06-postgresql-schema-design.md), [RLS](08-security-and-rls.md), [pipeline](12-pipeline-management.md), [integration](17-external-integrations.md), [testing](21-testing-and-quality.md).
