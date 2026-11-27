# Unified activities and communications

## Purpose and scope

Build a centralized private engagement history across companies, people, contacts, opportunities and applications (Master Specification §13). Do not create independent, inconsistent timelines in every module. A single activity can be associated with several related entities through explicit association tables. Manual engagement entry precedes complex provider synchronization in the proposed MVP.

## Entity architecture

| Entity group | Contract |
| --- | --- |
| engagement.activities | UUIDv7 identity, tenant, activity type, occurred_at, title/body or safe summary, source, actor and audit timestamps |
| engagement.activity_types | Tenant-configurable classification for email, call, meeting, interview, note, message, application submission, follow-up, status/document change and AI recommendation |
| activity_people/companies/contacts/opportunities/applications | Explicit tenant-owned many-to-many links; company links point to crm.tenant_companies, never reveal subscriber activity in directory.companies |
| communication_threads | Private conversation grouping; provider thread identity scoped to tenant/connection when imported |
| communication_messages | Thread, direction, sender/recipient metadata, body or safe content reference, external ID and sent/received timestamps |
| communication_participants | Role-specific sender/to/cc/bcc participants; optional private person/contact association |
| engagement.notes | Private narrative content and explicit approved related-record associations |
| engagement.tasks/reminders | Tenant, due date/time, priority, status, completion, source and explicit related-record associations |

The exact optional columns and any additional communication-to-entity association tables are proposed implementation detail. Prefer constrained junctions over arbitrary `(entity_type,entity_id)` links that cannot have meaningful database foreign keys. Parent-child and association FKs include tenant_id. Activities are not a substitute for security audit logs or pipeline transition history; they can present those events without becoming their authoritative store.

## Activity lifecycle and timeline

Create an activity and its association rows transactionally. An application submission can appear once in its application, opportunity and company timelines through one activity ID. Timeline pagination uses a stable timestamp-plus-ID cursor. Editing a manual note updates its presentation record; security-relevant changes retain an audit trail. Imported provider messages require provenance and correction handling rather than accidental manual rewriting of provider identity.

## Communications workflow

Provider ingestion normalizes external IDs and enforces unique(tenant_id,integration_connection_id,provider_message_id). Similar subjects are not sufficient thread identity. Do not deduplicate across tenants or unrelated connections. Persist cursor/checkpoint only with a durable ingestion outcome; repeated delivery must not duplicate messages or activities. Ambiguous email-to-application matches are suggestions requiring review, not automatic associations based only on company domain.

Preserve sender/recipient roles, direction and actual timestamps; a contact association is optional when a participant has not been entered as a person. Do not auto-create shared people or publish their addresses to directory records. For imported HTML, retain only safely rendered/sanitized content and apply remote-content privacy rules. Attachments use the document authorization path. Outbound drafts are distinct from sent messages; provider-confirmed sending and reconciliation determine delivery state.

## Tasks and reminders

Support follow-ups, deadlines, interviews, assessments, offers, manual tasks and authorized automation. Proposed statuses: pending, completed, cancelled; final vocabulary requires approval. Reminders record delivery attempts and use a stable dedup key so job retries do not repeatedly notify. Completion and reopening are explicit commands. Schedule instants in TIMESTAMPTZ and retain subscriber timezone when future local-time interpretation matters. Do not put sensitive salary or contact data in lock-screen notification text by default.

## Security, dependencies and implementation

RLS covers every association as well as visible parent records. Thread search, snippets, unread counts, exports and notification subscriptions cannot expose other tenants. Tokens remain in integration credentials; worker payloads carry minimal authorized references. Depend on [people](10-people-and-contacts.md), [applications](11-opportunities-and-applications.md), [documents](14-documents-and-interviews.md), [integrations](17-external-integrations.md), [automation](16-automation-engine.md) and [schema](06-postgresql-schema-design.md).

## Acceptance criteria

One activity appears in several authorized timelines without duplication. Foreign-tenant association rows fail constraints. Re-ingesting the same provider message produces one message/activity. Same external ID under a different tenant connection remains isolated. Unmatched participants do not become global people. Failed reminder jobs retry without duplicate notification effects. Rich email content cannot execute scripts or leak unauthorized attachments.

## Outstanding decisions

Approve note/task association tables, email body storage/retention, remote-image policy, message editing/deletion rules, notification channels, recurrence and communication association UX. Provider-specific threading/synchronization contracts require a selected integration and current official documentation before implementation.
