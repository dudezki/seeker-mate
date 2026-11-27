# Product requirements

## Purpose, users and scope

Define career relationship management from the job seeker's perspective. The authenticated subscriber is the job seeker or career professional. A recruiter, hiring manager, employer, agency or professional connection is represented as private CRM data, not an initial-release subscriber account type. A personal tenant is provisioned at registration; collaboration-ready membership structure must not force collaborative UI into MVP.

## Required business capabilities

| Area | Requirement | Core acceptance example |
| --- | --- | --- |
| Company identity | Search and reference approved shared company identities and branches | Two tenants reference one company with independent CRM profiles |
| Private account | Save ratings, preferences, priority, salary targets and relationship state privately | Another tenant cannot infer the company was saved |
| Provisional identity | Continue CRM work before global approval | A new private company accepts contacts and opportunities while review is pending |
| People | Separate identity from contact relationship; support many emails, phones, profiles and affiliations | One person changes employer without losing previous affiliation |
| Contacts | At most one contact per tenant/person; multiple roles per contact | One relationship is both referral and interviewer |
| Opportunities | Research/save/shortlist a prospective opening before applying | Saved opportunity appears without an application |
| Applications | Model actual pursuit separately with many contacts | One application records recruiter and hiring manager independently |
| Pipeline | Configurable pipelines/stages with complete transition history | A validated move records previous/new stages and actor |
| Engagement | Unified activities, communications, tasks, reminders and documents | One activity appears consistently on linked company and application views |
| Career outcomes | Multiple interviews, assessments, offers and private negotiation details | Multiple rounds and compensation history remain private |
| Intelligence | Tenant-scoped AI recommendations with auditability and approvals | A proposed external action waits for authorized approval |
| Commercial service | Server-side entitlements separate from ownership | Downgrade preserves tenant ID and records |

## Data ownership and constraints

Only approved public organizational facts enter the shared directory. Global company domains and aliases aid matching but do not independently prove legal identity. Branches belong to their company. Private company profiles bridge shared identities to tenant relationships, with one resolved profile per tenant/global company. Private provisional companies must not be visible to other subscribers.

People are never global. Individual contact details and affiliations remain private irrespective of source. Opportunity/application references must agree on tenant. Pipeline stages must agree on pipeline and tenant. Application state is derived from current stage and history rather than conflicting mutable status columns. Saved and shortlisted are opportunity lifecycle states, not application pipeline stages.

## Target scope and staged MVP proposal

The full entity hierarchy is target architecture, not an instruction to build every table immediately. Recommended reviewable MVP: manual-entry platform foundation, directory/provisional company flow, people/contacts/affiliations, opportunities/applications/configurable pipelines, and basic manual activities/notes/tasks. Retain foundational audit, RLS, export/deletion design and testing from the beginning. Documents, interviews, assessments, offers and richer communications can follow in engagement increments. Complex email/calendar integrations, AI, automation, paid billing and advanced analytics follow the core CRM. This is a scope proposal pending user approval; follow the final table in [implementation phases](23-implementation-phases.md).

## Nonfunctional requirements

Enforce defense in depth: authentication, membership verification, action authorization, RLS, composite FKs, least-privilege roles, isolated files/caches/jobs/vector search, secure sessions and credential storage. Provide versioned REST contracts, validation, consistent errors, correlation IDs, search/filter/sort/pagination and OpenAPI documentation. Interface behavior must be accessible, responsive and recoverable. Numerical compensation uses exact decimal values; actual timestamps are UTC with presentation timezone conversion.

No numerical availability, latency, scale, retention or recovery target has been approved. Specify measurable targets before release rather than inventing commitments. No compliance certification or production readiness is implied.

## Workflows and acceptance

A user can register, receive a personal tenant, select or privately create a company, add a person/contact before an application, save an opportunity and later create an application. A pipeline move must be authorized, validated and recorded atomically. A duplicate global resolution must preserve all private associations. Shared search, errors, analytics and notifications never expose whether other subscribers applied or received an offer.

Test at least two tenants plus an authorized platform directory reviewer. Include permitted cases and cross-tenant read/write/reference failures. Subscription lifecycle tests must confirm stable ownership. Accessibility and retry/conflict behavior are part of acceptance, not optional polish.

## Dependencies and outstanding decisions

See [directory](09-global-company-directory.md), [people](10-people-and-contacts.md), [opportunities](11-opportunities-and-applications.md), [pipeline](12-pipeline-management.md), [UI](20-ui-ux-design-system.md) and [quality](21-testing-and-quality.md). Resolve repeated-application semantics, provisional physical design, privacy/retention periods, moderation authority and final MVP feature boundaries. Do not silently approve proposed technologies while implementing product requirements.
