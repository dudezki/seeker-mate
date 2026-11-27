# Opportunities and applications

## Purpose and scope

Represent a prospective employment opening separately from an actual pursuit of it (Master Specification §10). Users can save, research, evaluate and shortlist an opportunity before applying. Both entities are private tenant transactions. MVP should support manual entry before job-platform automation. Do not reduce relationship management to records that exist only after application submission.

## Entity contracts

| Entity | Core attributes and relationships |
| --- | --- |
| career.opportunities | Tenant company, optional company branch, title, description, employment type, work arrangement, salary range/currency, job URL, closing date, opportunity status, audit timestamps |
| career.opportunity_sources | Many source associations per opportunity; job source reference, source URL, provider/manual identity and discovered time |
| career.opportunity_contacts | Explicit many-to-many link between opportunity and private contacts; optional contextual role |
| career.applications | One opportunity, selected pipeline/current stage, applied_at, expected salary/currency, priority, method, closed_at and timestamps |
| career.application_contacts | Multiple private contacts involved with one application, without single recruiter/hiring-manager columns |

Each independently addressable entity has a UUIDv7 ID. Pure associations may use approved composite keys. All tenant-owned references include tenant_id; selected branches must match the tenant company's resolved directory company. Optional company branches remain null for provisional organizations. Application ownership is never inferred solely through the opportunity join: every application carries non-null tenant_id.

## Proposed application-attempt policy

The source explicitly leaves repeated attempts unresolved. **Proposed default for review:** preserve multiple historical attempts using `attempt_number INTEGER NOT NULL CHECK(attempt_number>0)` and unique(tenant_id,opportunity_id,attempt_number). Keep an immutable application ID for each attempt. Allocate attempt numbers within a concurrency-controlled transaction, and do not overwrite an old application when the user reapplies. Whether a second simultaneously active attempt is allowed remains an approval gate. If only one attempt is selected for MVP, document that limitation rather than adding an accidental unique(opportunity_id) constraint.

## Business workflows

1. Save an opportunity against an existing or provisional private company; add several sources and relevant contacts.
2. Research/shortlist using opportunity lifecycle state. Saved and shortlisted are not application pipeline stages.
3. Record an actual application with a valid selected pipeline/stage, method and submitted timestamp. Creating a planned opportunity must not automatically assert submission.
4. Transition the application through the centralized transition command and append history atomically.
5. Associate communications, documents, interviews, assessments and offers without duplicating private company identity.

The source does not finalize opportunity status vocabulary. Proposed initial states are saved, researching, shortlisted, closed; validate exact semantics before implementation. Record compensation as NUMERIC(19,4), never floating point; salary_min <= salary_max when both exist, currency required when an amount exists, and frequency must be represented before cross-offer comparisons. Do not compare annual and monthly figures without normalization metadata.

## Constraints and deletion

Use composite FK(tenant_id,opportunity_id), and the pipeline/stage consistency key described in [pipeline management](12-pipeline-management.md). Opportunity deletion with applications defaults RESTRICT. Closing/archiving an opportunity does not erase applications or set an application outcome silently. Deduplication based only on job title/company is unsafe: distinct openings and re-postings may look similar. Imports must preview uncertain matches and scope provider identities to tenant and source connection.

Avoid a second independently writable application status conflicting with the current stage. `closed_at` must be updated by the transition service, consistent with the terminal-stage classification. Transactional history is the source for time-in-stage analytics. Handle reopen and backdated corrections explicitly rather than mutating prior events invisibly.

## Security, dependencies and implementation guidance

Validate tenant membership, action permissions and all referenced contacts before writes; database ownership constraints remain mandatory for bulk imports too. List, search, count, export and analytics must use the same visibility rules. Do not expose whether another subscriber saved or applied to the same organization. Depend on [people](10-people-and-contacts.md), [directory](09-global-company-directory.md), [activities](13-activities-and-communications.md), [schema](06-postgresql-schema-design.md) and [API design](19-api-design.md).

## Acceptance criteria

Save an opportunity without an application and with multiple sources/contacts. Create a manual application and preserve submitted time. Reject a cross-tenant opportunity/contact and a wrong-company branch. Confirm source imports do not duplicate records on retry. Reject a stage outside the selected pipeline. Reapplication preserves the prior attempt under the approved attempt policy. Opportunity archive retains history and private attachments.

## Outstanding decisions

Approve attempt policy, active-attempt rules, source dedup keys, opportunity lifecycle, compensation frequency model and archive/restore behavior. Decide applicant-record backdating/correction permissions before importing historical applications.
