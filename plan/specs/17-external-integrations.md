# External integrations

## Purpose, scope and status

Design private subscriber integrations for Gmail, Google Calendar, Microsoft Outlook/Graph/Calendar, authorized job/document imports and a future browser extension (Master Specification §27). These are proposed integrations; their inclusion/order and provider scopes require approval. Manual entry is the MVP baseline. No credentials, provider connection, scraping activity or external action is authorized by this documentation task.

## Entities and ownership

| Entity | Responsibility and constraints |
| --- | --- |
| integration.integration_providers | Restricted provider catalog/configuration, supported capabilities and version metadata |
| integration.integration_connections | Tenant-private account authorization, provider account ID, granted scopes, connection state and sync checkpoint |
| integration.integration_credentials | Encrypted credential material/key reference; composite tenant/connection FK; server/worker access only |
| integration.synchronization_jobs | Tenant/connection, requested scope, cursor, actor, state and dedup identity |
| integration.synchronization_logs | Bounded safe diagnostics, timing, counts and correlation IDs without tokens/message bodies |
| integration.webhook_events | Provider event identity, validation result, tenant/connection resolution, processed state and replay control |

Native UUIDv7 entity keys and composite ownership FKs apply. Provider account/message/event IDs are external natural identifiers, not replacements for Seekers UUIDs. Their uniqueness must include the correct provider/tenant/connection scope. Tokens never appear in frontend responses, browser storage, logs, AI prompts or exported CRM data.

## OAuth and connection lifecycle

Provider authorization initiation binds the requesting authenticated user, tenant and CSRF/state context. Use the provider-supported secure authorization flow with least required scopes; provider-specific details must be verified against current official documentation during implementation. Callback handling revalidates state and user/tenant authority before storing tokens. A signed webhook or valid OAuth callback is not itself permission to access arbitrary tenant data.

Proposed states: pending, connected, reauthorization_required, paused, revoked and failed. Model expiry and granted capability explicitly; do not equate a nominal connected flag with valid authorization. Token refresh is concurrency controlled so several workers do not lose rotated credentials. Store encryption keys separately from ciphertext and plan key rotation. On disconnect, stop unstarted jobs, revoke provider access where supported, securely remove credentials and retain/delete imported records according to the approved retention policy.

## Synchronization contract

Use incremental provider cursors/checkpoints where available. Normalize records within the tenant and make upserts idempotent with provider-specific identity. Cursor advancement follows a durable processed page; a failure must not permanently skip items. Define initial backfill windows, overlap/reconciliation, deletion/tombstone handling, partial failure and resync behavior. Apply bounded retries/backoff and provider rate-limit responses without uncontrolled polling.

Validate webhook signatures/challenges/replay rules according to the selected provider and verify the event targets a known authorized connection. Webhooks enqueue minimal work; do not trust payload-supplied tenant IDs. Deduplicate before mutating CRM records. Secure outbound calls against arbitrary destinations; imported URLs are untrusted. Avoid unauthorized scraping, unsupported automation or terms violations; do not assume public access permits extraction/reuse.

## Domain associations and external actions

Email ingestion writes through engagement contracts; calendar events link authorized interviews/tasks rather than copying the tenant model into provider IDs. Automated message/application matching remains a suggestion when evidence is ambiguous. Imported recruiter identities remain private people/contact records. Outbound messages and application submissions require specific user intent or valid approval under the automation policy; OAuth scope alone is not user approval to send everything.

External mutations need stable request identity and uncertain-outcome reconciliation. Distinguish drafted, requested, provider-confirmed and failed states. Never report a message as sent solely because a model generated it or a job was queued.

## Security, dependencies and acceptance

Depend on [communications](13-activities-and-communications.md), [documents/interviews](14-documents-and-interviews.md), [automation](16-automation-engine.md), [billing](18-subscriptions-and-billing.md), [RLS](08-security-and-rls.md) and [API](19-api-design.md). Credential access uses a narrower service boundary than ordinary CRM reads; support roles have no default token access.

Acceptance requires a second tenant's connection to be unusable even with a known UUID; repeated page/webhook delivery produces no duplicate messages; callback state mismatch/replay is rejected; revoked scope/expired refresh creates a recoverable reauthorization state; cursor retry preserves records; rate limits do not spin; disconnect stops authorized execution; logs/frontend responses contain no credentials. Provider contract tests use safe fixtures and non-production accounts with explicit authorization.

## Outstanding decisions

Approve providers/scopes, developer applications, encryption/key management, backfill windows, sync direction, provider-deletion semantics, retention and reconnect behavior. A provider adapter is not finalized until its current official API contract and limits are verified.
