# Documents, interviews, assessments and offers

## Purpose and scope

Preserve private career evidence and recruitment outcomes (Master Specification §§12,14,18,24). Scope includes document metadata/versioning and application-related interviews, assessments and offers. Monetary, assessment and negotiation information is always tenant private. Object storage holds file bytes; PostgreSQL holds authorized metadata, not raw-file blobs by default. Detailed workflows may be staged after the core career pipeline under the approved roadmap.

## Entities and data contracts

| Entity | Required meaning and proposed fields |
| --- | --- |
| engagement.documents | Private logical document: title, classification, tenant, creator, lifecycle state |
| engagement.document_versions | Immutable version: document FK, file name/MIME, byte size BIGINT, object identifier, content hash, upload time, version number and scan state |
| engagement.application_documents | Explicit application-to-document/version association; tenant-owned composite FKs |
| career.interviews | Application, type, round, scheduled start/end, timezone, meeting URL, status, private notes/preparation references |
| career.interview_participants | Explicit interview-to-private-person/contact associations with contextual role |
| career.assessments | Application, classification, deadline, submitted time, status, private result and approved supporting document associations |
| career.offers | Application, base salary/range, currency/frequency, bonuses/benefits, employment/work arrangement, start/expiry dates, status and acceptance/rejection time |

All entities have UUIDv7 IDs except approved pure association composite keys. Every tenant-to-tenant reference includes tenant_id. Supporting interview/assessment/offer document associations may need additional explicit junction tables: proposed extensions must be recorded rather than hidden in unrestricted polymorphic links. Offer negotiation history must be append-only events or versioned structured terms; overwriting salary without history is insufficient. Exact negotiation-history entity is an outstanding design addition.

## Document workflow

1. Authorize upload intent against tenant membership, permissions, approved limits and document purpose.
2. Allocate a private object key and short-lived upload mechanism; never trust a client-supplied arbitrary storage path.
3. Finalize only after verifying object existence, expected size/type/hash as applicable and required scan result.
4. Make the version available through server-authorized metadata and short-lived downloads. Failed uploads remain unavailable and are cleaned up safely.
5. Link the selected immutable version to the application so later resume edits do not erase what was submitted.

A prefix is a storage organization convention, not sufficient authorization. Buckets/objects remain private, signed URLs are credentials, and logs must not retain full signed URLs. Server-generated download names and response headers prevent unsafe content interpretation. Replacement creates a new version; it does not mutate the uploaded bytes under an existing version ID.

## Scheduling and recruitment rules

An application may have several interview rounds and participants. Start/end are TIMESTAMPTZ with end > start; retain an IANA-style timezone identifier for display/context subject to implementation validation. Cancellation/re-scheduling preserves prior event history. Calendar provider integration is optional and separate from storing a manual interview.

Assessment deadlines/submissions/results remain private. Status/date consistency must distinguish scheduled, submitted, completed and expired states once approved; late submission cannot silently erase the deadline. Supporting artifacts follow document access rules.

Offers use NUMERIC(19,4), currency references and explicit salary frequency. Validate min <= max where present; compare compensation only after frequency/currency normalization policy is defined. Multiple offers/revisions must be preservable. Accept/reject and negotiation changes require explicit subscriber intent; an AI recommendation is not acceptance. Do not automatically send an external message when a private offer status changes.

## Security, deletion and dependencies

RLS protects metadata, recruitment events and all associations. Foreign-tenant file IDs cannot be linked to an application or downloaded. Account deletion coordinates database metadata, object versions, embeddings, cached snippets, provider tokens and backups according to approved retention. Default parent-to-business-child deletion is RESTRICT; approved junction cleanup may cascade. Depend on [applications](11-opportunities-and-applications.md), [engagement](13-activities-and-communications.md), [integrations](17-external-integrations.md), [security](08-security-and-rls.md) and [schema](06-postgresql-schema-design.md).

## Acceptance criteria

Uploaded bytes are inaccessible before finalization; unapproved files remain quarantined. Application links retain the submitted document version after a new version uploads. Tenant A cannot link/download B's file, including through signed-URL endpoints. Interview participant FKs reject another tenant. Invalid time/salary ranges fail validation/constraints. Re-scheduling preserves history. Negotiation history remains readable after revised terms; accepting an offer does not silently execute external actions.

## Outstanding decisions

Approve storage provider, limits, scanning, retention, file classification, negotiation event model, exact document associations, interview status vocabulary and assessment result structure. Define time-frequency compensation normalization before comparative analytics.
