# Private tenant CRM

Confirmed: tenant CRM information is private. Entity choices below are proposed pending original requirements.

## Ownership

A tenant-company relationship links a tenant to a shared company. Its owner, labels, notes, status and custom values are private. A second tenant may create an independent relationship without knowing the first exists. Decide whether multiple relationships to one company in a tenant are allowed; do not impose uniqueness until confirmed.

Candidate entities include private contacts, notes, tasks, opportunities and activity records. Every tenant-owned entity, join record, attachment reference and export job carries tenant_id. Global users may have memberships in several tenants; that does not make their CRM data global.

## Commands and validation

Create, read, update, archive, restore, search and export must all enforce tenant membership and action-level permission server-side. Resolve related tenant records through composite ownership keys. Treat bulk commands and nested writes as the same authorization problem as single-row requests.

Define required fields, status transitions, duplicate handling, ownership reassignment, optimistic concurrency, archiving, hard deletion and retention with the user before implementation. Never propagate private contact or note data into directory records automatically.

## Acceptance

Tenant A cannot read, edit, reference, count or export tenant B's records through direct IDs, search, imports, batch APIs or files. Archiving and restoration preserve ownership. Reassigning a user does not transfer records across tenants. Unlinking a shared company follows explicit reference rules and does not delete the directory company.
