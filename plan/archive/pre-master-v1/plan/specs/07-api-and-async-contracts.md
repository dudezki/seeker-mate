# API and asynchronous contracts

All endpoint names, transport choices and integrations remain proposed. Define commands and schemas after product scope and stack approval.

## Request contracts

Use authenticated server-side tenant resolution. Validate input fields, length, permitted enums and UUIDs; reject mass assignment of tenant_id, verification state and other privileged fields. Return only permitted shared or tenant-owned fields. Provide stable error categories, request correlation IDs and rate limits proportional to the operation.

Define pagination and stable sorting, transaction boundaries and concurrency behavior. Avoid raw database errors that expose another tenant's existence. A resource ID alone must never authorize a read. Search counts and autocomplete follow the same visibility rules as list endpoints.

## Mutation behavior

Define duplicate submission handling and idempotency for operations with external or expensive effects. Scope idempotency keys to tenant, actor and operation, bind them to a request fingerprint and define expiry. Ordinary edits need a documented conflict mechanism when simultaneous writes matter.

## Async work

Persist tenant, initiating actor, approved operation and minimal parameters. Workers validate the job's tenant scope and current authorization according to the approved revocation policy. Do not trust a queue payload alone. Define bounded retries, backoff, poison-job handling, cancellation and resumability. Handle external side effects with idempotent reconciliation.

Progress polling/push endpoints and result downloads are authorized. Tenant context must be reset between jobs. Exports expire and follow retention policy. Imports validate every relationship, report row errors without private-data leaks, and have an explicit all-or-nothing versus partial-success contract.

## Acceptance

Duplicate requests do not duplicate external effects; retries cannot switch tenant; stale responses cannot overwrite newer state; unauthorized job status/results are inaccessible; revoked actors follow the approved policy; errors remain actionable without leaking data.
