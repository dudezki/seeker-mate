# People, contacts and company affiliations

## Purpose and scope

Preserve the distinction between a person's identity and the subscriber's relationship with that person (Master Specification §9). Every person, email, phone, professional profile and affiliation is tenant private, even if sourced from a publicly visible profile. Recruiters and employers are CRM entities, not authenticated subscriber account types. MVP relationship management must work without any opportunity or application.

## Entities and cardinalities

| Entity | Required meaning and proposed data contract |
| --- | --- |
| crm.people | Tenant-owned identity; display_name required, first/middle/last names optional; active state and timestamps |
| crm.person_emails | Many per person; email VARCHAR(254), label, primary/verified flags, verified_at |
| crm.person_phones | Many per person; phone VARCHAR(32), label, primary/verified flags, verified_at |
| crm.person_profiles | Many per person; profile type and URL, never one hardcoded LinkedIn field |
| crm.contacts | Zero or one subscriber relationship per person; relationship status/score, contact/follow-up times, favorite/archive flags |
| crm.contact_types | Tenant-configurable relationship classifications, subject to approved semantics |
| crm.contact_roles | Tenant-owned role definitions, supporting recruiter, hiring manager, interviewer, referral, colleague and custom roles |
| crm.contact_role_assignments | **Proposed additional association** implementing multiple roles per contact; composite PK(tenant_id,contact_id,contact_role_id) |
| crm.person_company_affiliations | Many-to-many historical relationship between people and private tenant company profiles; title, department, dates, current flag and optional approved branch |

People have 0:N email/phone/profile rows, 0:1 contact, 0:N affiliations. Each affiliation belongs to exactly one person and one tenant company; each may have many affiliations. A person may hold concurrent roles at different organizations. Do not overwrite their old employer when recording a move.

```mermaid
erDiagram
  PEOPLE ||--o{ PERSON_EMAILS : has
  PEOPLE ||--o{ PERSON_PHONES : has
  PEOPLE ||--o{ PERSON_PROFILES : has
  PEOPLE ||--o| CONTACTS : relationship
  CONTACTS ||--o{ CONTACT_ROLE_ASSIGNMENTS : holds
  CONTACT_ROLES ||--o{ CONTACT_ROLE_ASSIGNMENTS : assigns
  PEOPLE ||--o{ PERSON_COMPANY_AFFILIATIONS : history
  TENANT_COMPANIES ||--o{ PERSON_COMPANY_AFFILIATIONS : employs
```

## Business rules and constraints

Use native UUIDv7 entity IDs; all private references include tenant_id and match a composite parent key. `contacts` has unique(tenant_id,person_id); score is null or 0–100. Primary email/phone uniqueness is proposed per tenant/person, using a partial unique index where is_primary is true; duplicate handling must allow legitimate shared mailboxes rather than assuming one email identifies one global person. Verification flags require a defined method and must not imply the platform independently verified an imported address.

Affiliation end_date cannot precede start_date. Proposed consistency check: is_current implies end_date is null. Multiple current affiliations are allowed. A selected branch must belong to the resolved company referenced by tenant_company; unresolved companies cannot have a directory branch. The physical model must enforce this through constrained company identity plus controlled writes/constraint triggers, not a client-side selector alone. Retain past affiliation data unless controlled deletion requires removal.

`contact_role_assignments` has composite ownership FKs to contacts and contact_roles. A role is classification, not an application participant: use opportunity_contacts/application_contacts for context-specific involvement. Do not hardcode recruiter_id/hiring_manager_id columns on applications.

## Security and implementation guidance

RLS covers the parent, child contact methods, role definitions/assignments and affiliation records. Tenant A cannot associate its contact with tenant B's person or role even when UUIDs are known. API projections omit private contact details unless the current user has access. Never submit person information as global company evidence automatically. Import/dedup stays within one tenant; proposed merge preview must retain affiliation/contact history and require an explicit subscriber action.

Private retirement/archive is distinct from deletion. Preserve unique contact-per-person ownership during restore; do not silently recreate a second active contact. Person-to-contact deletion defaults RESTRICT. Delete pure junctions only through approved parent deletion workflows.

Dependencies: [directory/private companies](09-global-company-directory.md), [schema](06-postgresql-schema-design.md), [tenant architecture](07-multi-tenant-architecture.md), [activities](13-activities-and-communications.md) and [career associations](11-opportunities-and-applications.md).

## Acceptance criteria

Create a person with two emails, two profiles and two current affiliations before any application exists. Add one contact with several roles; reject a duplicate contact. Preserve affiliation history when changing employers. Reject cross-tenant person, company and role references, wrong-company branches and invalid dates/scores. Two tenants independently recording the same recruiter must produce isolated records and search results.

## Outstanding decisions

Approve role-assignment entity and exact role/type semantics, primary-method uniqueness, contact verification evidence, normalization/dedup strategy, merge recovery and applicable retention. No global person directory or recruiter login is permitted as a shortcut.
