# Seekers — Master Project Specification

**Version:** 1.0  
**Date:** November 27, 2026  
**Project:** Seekers SaaS  
**Status:** Architecture and Technical Planning  
**Execution Environment:** ChatGPT Work  
**Implementation Agent:** Claude Code  
**Target Local Directory:** `~/Projects/seekers/`

---

# 1. Execution Instructions

Create a local project directory on my Mac containing comprehensive, implementation-ready Markdown documentation for the Seekers SaaS application.

The purpose of this task is to establish the complete technical blueprint, database architecture, engineering standards, product specifications, and development roadmap that Claude Code will subsequently execute.

**Do not implement the application yet.**

This task is exclusively for:

- Product planning
- Technical architecture
- Database engineering
- Entity relationship modeling
- SaaS architecture
- Security architecture
- API specifications
- UI/UX specifications
- Engineering governance
- Implementation milestones
- Testing and acceptance criteria

Preserve all architectural requirements described in this document. Do not simplify the system into a conventional job application tracker.

Create detailed individual Markdown specifications under `plan/specs/`.

If the target directory already exists, inspect its contents and preserve existing work before making changes.

---

# 2. Product Identity

| Property | Definition |
|---|---|
| Product name | Seekers |
| Product category | Career Relationship Management |
| Abbreviation | CRM |
| Product type | Multi-tenant SaaS |
| Target users | Job seekers and career professionals |
| Positioning | The CRM built for job seekers |
| Tagline | Your career. Your pipeline. Your future. |
| Alternative positioning | The Career Operating System |
| Brand personality | Modern, intelligent, professional, empowering |
| Proposed brand colors | Deep charcoal, emerald green, white |

## Product vision

Seekers is an intelligent career relationship management platform that enables individuals to manage their job search, professional relationships, career opportunities, communications, interviews, negotiations, and career development through a centralized SaaS platform.

The application should apply enterprise CRM principles to the job seeker's perspective.

Seekers is not primarily a job board, recruitment agency platform, applicant tracking system for employers, or employer-facing hiring platform.

The authenticated end user is the job seeker.

Recruiters, companies, hiring managers, staffing agencies, employers, and other professional contacts are CRM entities rather than authenticated platform users.

## Product philosophy

Treat career management as a business pipeline.

| Traditional CRM | Seekers |
|---|---|
| Accounts | Companies |
| People | Professional individuals |
| Contacts | Professional relationships |
| Leads | Career prospects |
| Opportunities | Job opportunities |
| Deals | Applications |
| Sales pipeline | Career pipeline |
| Deal value | Potential compensation |
| Sales activities | Career engagement activities |
| Sales intelligence | Career intelligence |
| Closed won | Offer accepted |

A user must be able to establish professional relationships with companies and individuals without having an existing job application.

---

# 3. SaaS Architecture

Seekers must be designed as a commercial, multi-tenant SaaS application from the beginning.

Use a hybrid architecture consisting of:

1. Platform-managed entities
2. Global shared master data
3. Private tenant-owned CRM entities
4. Private tenant-owned transactional records
5. Private tenant-owned engagement records
6. Private tenant-owned AI and automation records
7. Platform governance and commercial subscription services

## Core architectural principle

Share organizational identities. Isolate personal relationships, recruitment activities, communications, and career intelligence.

## Data ownership boundaries

### Platform-owned shared data

Only verified and appropriately sourced public organizational information may be shared across subscribers.

Examples:

- Global company name
- Legal company name
- Public display name
- Official website
- Official company domains
- Official company LinkedIn page
- Public careers page
- Public company description
- Industry classification
- Headquarters
- Public branch addresses
- Public geographic information
- Public corporate relationships
- Company aliases
- Public reference data

### Private tenant-owned data

The following must never be shared between subscribers:

- People
- Recruiters
- Hiring managers
- Contact persons
- Personal and work email addresses associated with individuals
- Phone numbers associated with individuals
- Professional profiles associated with individuals
- Person-to-company affiliations
- Relationship history
- Saved companies
- Company preferences
- Company ratings
- Job opportunities saved by a user
- Job applications
- Interview schedules
- Interview notes
- Assessment results
- Salary expectations
- Compensation negotiations
- Job offers
- Resumes
- Cover letters
- Documents
- Emails
- Communication history
- Tasks
- Reminders
- Private notes
- AI conversations
- AI insights
- AI evaluations
- Embeddings
- Automation workflows
- Integration connections

Even if two subscribers independently add the same recruiter, their person and contact records remain isolated.

Do not create a global directory of individual people.

## Conceptual architecture

    Seekers SaaS Platform
    │
    ├── Shared Global Directory
    │   ├── Companies
    │   ├── Company Branches
    │   ├── Company Domains
    │   ├── Company Aliases
    │   ├── Industries
    │   └── Geographic Reference Data
    │
    ├── Tenant A
    │   ├── Private Company Profiles
    │   ├── People
    │   ├── Contacts
    │   ├── Opportunities
    │   ├── Applications
    │   ├── Communications
    │   └── AI Intelligence
    │
    └── Tenant B
        ├── Private Company Profiles
        ├── People
        ├── Contacts
        ├── Opportunities
        ├── Applications
        ├── Communications
        └── AI Intelligence

Tenants A and B may reference the same global company ID, but they must never access each other's private CRM records.

---

# 4. Tenant and Subscription Architecture

Tenant identity and subscription identity must be separate.

A tenant is the data ownership and security boundary.

A subscription is the commercial entitlement boundary.

A subscriber upgrading, downgrading, cancelling, renewing, or changing a billing plan must not receive a new tenant identity.

## Platform entities

- `users`
- `user_profiles`
- `tenants`
- `tenant_members`
- `user_preferences`
- `subscription_plans`
- `subscriptions`
- `features`
- `plan_features`
- `feature_entitlements`
- `usage_records`

Initially, every registered job seeker receives a private personal tenant.

The tenant membership structure should support future expansion without requiring collaborative workspaces during MVP development.

Do not introduce employer or recruiter account types in the initial release.

Platform administrative roles must be separately authorized and must not be confused with subscriber-facing roles.

Platform administrators must not have unrestricted access to private subscriber data by default.

---

# 5. Database Engine and Architecture

## Proposed database technology

- PostgreSQL 18
- PostgreSQL native UUID type
- UUIDv7 primary key generation
- PostgreSQL Row-Level Security
- pgvector for AI embeddings
- Version-controlled database migrations
- Domain-based logical schemas
- Composite foreign keys for tenant isolation
- Normalized relational database design

Use a single PostgreSQL database with multiple logical schemas initially.

Database name:

`seekers_db`

## Database schemas

| Schema | Responsibility | Visibility |
|---|---|---|
| `platform` | Users, tenants, membership, platform configuration | Restricted |
| `directory` | Global company directory and public company information | Shared |
| `reference` | Standardized lookup and classification data | Shared |
| `crm` | Private companies, people, contacts, affiliations | Tenant private |
| `career` | Opportunities, applications, pipelines, interviews, offers | Tenant private |
| `engagement` | Communications, activities, documents, tasks | Tenant private |
| `integration` | External connections and synchronization | Tenant private |
| `intelligence` | AI insights, embeddings, AI processing, automation | Tenant private |
| `billing` | Subscriptions, invoices, payments, usage metering | Restricted |
| `governance` | Moderation, verification, audit and compliance | Restricted |

Use `directory` instead of `global` as the schema name.

Logical schemas are organizational namespaces and do not independently guarantee tenant isolation.

---

# 6. Database Entity Hierarchy

Organize entities according to their domain and architectural level.

## Level 0 — Platform and ownership

    platform
    ├── users
    ├── user_profiles
    ├── tenants
    ├── tenant_members
    ├── user_preferences
    └── platform_settings

    billing
    ├── subscription_plans
    ├── subscriptions
    ├── features
    ├── plan_features
    ├── feature_entitlements
    ├── invoices
    ├── payments
    └── usage_records

## Level 1 — Shared global master entities

    directory
    ├── companies
    ├── company_branches
    ├── company_domains
    ├── company_aliases
    └── company_relationships

    reference
    ├── industries
    ├── countries
    ├── regions
    ├── cities
    ├── currencies
    ├── job_titles
    ├── job_sources
    ├── employment_types
    └── work_arrangements

## Level 2 — Private tenant master entities

    crm
    ├── tenant_companies
    ├── people
    ├── person_emails
    ├── person_phones
    ├── person_profiles
    ├── person_company_affiliations
    ├── contacts
    ├── contact_types
    ├── contact_roles
    ├── tags
    ├── custom_field_definitions
    └── custom_field_values

## Level 3 — Private tenant transactions

    career
    ├── opportunities
    ├── opportunity_sources
    ├── opportunity_contacts
    ├── applications
    ├── application_contacts
    ├── pipelines
    ├── pipeline_stages
    ├── application_stage_history
    ├── interviews
    ├── interview_participants
    ├── assessments
    └── offers

## Level 4 — Private tenant engagement

    engagement
    ├── activities
    ├── activity_types
    ├── activity_people
    ├── activity_companies
    ├── activity_contacts
    ├── activity_opportunities
    ├── activity_applications
    ├── communication_threads
    ├── communication_messages
    ├── communication_participants
    ├── documents
    ├── document_versions
    ├── application_documents
    ├── notes
    ├── tasks
    └── reminders

## Level 5 — External integrations

    integration
    ├── integration_providers
    ├── integration_connections
    ├── integration_credentials
    ├── synchronization_jobs
    ├── synchronization_logs
    └── webhook_events

## Level 6 — AI and automation

    intelligence
    ├── ai_providers
    ├── ai_models
    ├── ai_conversations
    ├── ai_messages
    ├── ai_insights
    ├── ai_evaluations
    ├── ai_runs
    ├── ai_usage_records
    ├── embeddings
    ├── automation_rules
    ├── automation_triggers
    ├── automation_conditions
    ├── automation_actions
    ├── automation_runs
    └── action_approvals

## Level 7 — Governance

    governance
    ├── audit_logs
    ├── company_submissions
    ├── company_change_requests
    ├── company_verifications
    ├── company_data_sources
    ├── company_merge_history
    ├── security_events
    ├── data_export_requests
    └── data_deletion_requests

The entity list represents the target architecture. The specifications must identify which entities are required for MVP and which are deferred to subsequent implementation phases.

Do not create unnecessary complexity in the initial release.

---

# 7. Global Company Directory

Companies are global organizational master entities.

A company record should exist only once in the shared directory where its identity can be reliably established.

Multiple subscribers can independently reference the same company.

## directory.companies

Proposed columns:

    id                    UUID PK
    parent_company_id     UUID FK NULL
    legal_name            VARCHAR(255)
    display_name          VARCHAR(255)
    slug                  VARCHAR
    website               TEXT
    logo_url              TEXT
    industry_id           UUID FK
    description           TEXT
    linkedin_url          TEXT
    careers_url           TEXT
    verification_status   VARCHAR
    verified_at           TIMESTAMPTZ
    is_active             BOOLEAN
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

## directory.company_branches

    id                    UUID PK
    company_id            UUID FK
    branch_name           VARCHAR(255)
    branch_type           VARCHAR
    country_id            UUID FK
    region_id             UUID FK NULL
    city_id               UUID FK NULL
    address_line_1        VARCHAR(255)
    address_line_2        VARCHAR(255)
    postal_code           VARCHAR(20)
    latitude              NUMERIC(9,6)
    longitude             NUMERIC(9,6)
    is_headquarters       BOOLEAN
    verification_status   VARCHAR
    verified_at           TIMESTAMPTZ
    is_active             BOOLEAN
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

## directory.company_domains

Store verified or appropriately sourced organizational domains.

Support multiple domains per organization.

Do not assume a domain uniquely identifies a legal entity in every situation.

## directory.company_aliases

Support:

- Alternative company names
- Trading names
- Former company names
- Abbreviations
- Common spelling variations

## directory.company_relationships

Support public organizational relationships such as:

- Parent company
- Subsidiary
- Recruitment agency
- Outsourcing provider
- Affiliate
- Publicly documented business relationship

Only publicly documented relationships should enter the shared directory.

Confidential client relationships must remain tenant private.

## Company directory governance

Ordinary subscribers may search and reference approved global company records.

They must not have unrestricted write access to the global directory.

When a subscriber adds a company:

1. Search the global directory.
2. Normalize the company name and website.
3. Identify possible existing matches.
4. Evaluate legal identity and domains.
5. Allow the subscriber to select an existing company.
6. If no suitable match exists, create a private provisional company record or restricted submission.
7. Submit public organizational details for verification.
8. Approve the record before publication to the shared directory.
9. Associate the subscriber's private company profile with the approved global company.
10. Preserve all private CRM relationships during company resolution or merging.

Never publish subscriber-submitted information automatically.

The provisional company architecture must allow users to proceed with private CRM operations without waiting for global moderation.

The physical schema specification must explicitly define how provisional company records become linked to approved directory records.

## Company deduplication

Use a combination of:

- Legal company name
- Normalized company name
- Company aliases
- Official domain
- Country and jurisdiction
- Company registration identifiers, where lawfully available
- Verified public sources

Do not rely exclusively on company names or website domains.

Do not automatically merge ambiguous records.

Preserve company merge history and maintain referential integrity.

## Public data provenance

Store where global company information originated, when it was retrieved, and when it was verified.

Respect applicable source licensing, privacy obligations, website terms, and logo usage rights.

Publicly accessible information does not automatically grant unrestricted commercial reuse rights.

---

# 8. Private Tenant Company Profiles

The most important bridge entity is:

`crm.tenant_companies`

This entity represents an individual subscriber's private relationship with a global company.

The global company is the organizational identity.

The tenant company is the subscriber's CRM account.

## Proposed columns

    id                    UUID PK
    tenant_id             UUID FK
    company_id            UUID FK
    preferred_branch_id   UUID FK NULL
    custom_display_name   VARCHAR(255)
    relationship_status   VARCHAR
    priority              SMALLINT
    interest_level        SMALLINT
    target_salary         NUMERIC(19,4)
    currency_code         CHAR(3)
    personal_rating       SMALLINT
    is_favorite           BOOLEAN
    is_archived           BOOLEAN
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

## Constraints

- Primary key: `id`
- Unique: `(tenant_id, id)`
- Unique: `(tenant_id, company_id)` for resolved global companies.
- Foreign key: `tenant_id` references `platform.tenants`.
- Foreign key: `company_id` references `directory.companies`.
- Preferred branch must belong to the referenced company.
- Provisional company support must be explicitly designed before implementation.

## Example

    directory.companies
    Microsoft Corporation
            │
            ├── Tenant A: Microsoft CRM Profile
            │   ├── Private recruiters
            │   ├── Private applications
            │   └── Private notes
            │
            └── Tenant B: Microsoft CRM Profile
                ├── Different recruiters
                ├── Different applications
                └── Different notes

Neither subscriber should know whether the other subscriber has saved, contacted, or applied to the company.

---

# 9. People, Contacts and Affiliations

Separate person identity from professional relationship.

These are distinct entities.

## crm.people

A person represents an individual identity within a tenant.

    id                    UUID PK
    tenant_id             UUID FK
    first_name            VARCHAR(100)
    middle_name           VARCHAR(100)
    last_name             VARCHAR(100)
    display_name          VARCHAR(255)
    is_active             BOOLEAN
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

A person can:

- Change employers
- Hold multiple roles
- Be affiliated with multiple companies
- Participate in multiple interviews
- Be associated with multiple job opportunities
- Become a professional contact

People must remain tenant private.

## crm.person_emails

Support multiple email addresses for one person.

    id                    UUID PK
    tenant_id             UUID FK
    person_id             UUID FK
    email                 VARCHAR(254)
    label                 VARCHAR
    is_primary            BOOLEAN
    is_verified           BOOLEAN
    verified_at           TIMESTAMPTZ
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

## crm.person_phones

    id                    UUID PK
    tenant_id             UUID FK
    person_id             UUID FK
    phone_number          VARCHAR(32)
    label                 VARCHAR
    is_primary            BOOLEAN
    is_verified           BOOLEAN
    verified_at           TIMESTAMPTZ
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

## crm.person_profiles

Support profile URLs such as LinkedIn and professional portfolios.

Do not restrict each individual to one professional profile.

## crm.contacts

A contact represents the subscriber's professional relationship with a person.

    id                    UUID PK
    tenant_id             UUID FK
    person_id             UUID FK
    relationship_status   VARCHAR
    relationship_score    SMALLINT NULL
    last_contacted_at     TIMESTAMPTZ
    next_followup_at      TIMESTAMPTZ
    is_favorite           BOOLEAN
    is_archived           BOOLEAN
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

Constraints:

- Unique `(tenant_id, person_id)`
- Composite foreign key `(tenant_id, person_id)`
- Relationship score, if populated, must be between 0 and 100.

Contact roles must support multiple roles per contact.

Examples:

- Recruiter
- Hiring manager
- HR representative
- Technical interviewer
- Company executive
- Referral contact
- Professional connection
- Former colleague

## crm.person_company_affiliations

Preserve the employment and professional affiliation history of people.

    id                    UUID PK
    tenant_id             UUID FK
    person_id             UUID FK
    tenant_company_id     UUID FK
    company_branch_id     UUID FK NULL
    job_title             VARCHAR(255)
    department            VARCHAR(150)
    start_date            DATE
    end_date              DATE
    is_current            BOOLEAN
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

Enforce:

- Person and tenant company must belong to the same tenant.
- Selected branch must belong to the referenced company's organizational identity.
- End date cannot precede start date.
- Preserve historical affiliations.

## Relationship cardinalities

- People 1:N Person Emails
- People 1:N Person Phones
- People 1:N Person Profiles
- People 1:0..1 Contacts
- People 1:N Affiliations
- Tenant Companies 1:N Affiliations
- Companies 1:N Company Branches
- Companies 1:N Tenant Companies

The many-to-many relationship between people and companies is represented through affiliations.

---

# 10. Opportunities and Applications

An opportunity and an application are separate business entities.

An opportunity is a prospective employment opening.

An application is an actual pursuit of an opportunity.

A subscriber must be able to discover, save, research, evaluate, and shortlist opportunities before applying.

## career.opportunities

    id                    UUID PK
    tenant_id             UUID FK
    tenant_company_id     UUID FK
    company_branch_id     UUID FK NULL
    job_title             VARCHAR(255)
    job_description       TEXT
    employment_type_id    UUID FK
    work_arrangement_id   UUID FK
    salary_min            NUMERIC(19,4)
    salary_max            NUMERIC(19,4)
    currency_code         CHAR(3)
    job_url               TEXT
    closing_date          DATE
    opportunity_status    VARCHAR
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

Support multiple sources for the same opportunity.

Examples:

- LinkedIn
- JobStreet
- Indeed
- OnlineJobs.ph
- Company careers page
- Direct recruiter outreach
- Employee referral
- Manual entry
- Other job platforms

Use `opportunity_sources` for source associations.

## career.applications

    id                    UUID PK
    tenant_id             UUID FK
    opportunity_id        UUID FK
    pipeline_id           UUID FK
    pipeline_stage_id     UUID FK
    applied_at            TIMESTAMPTZ
    expected_salary       NUMERIC(19,4)
    currency_code         CHAR(3)
    priority              SMALLINT
    application_method    VARCHAR
    closed_at             TIMESTAMPTZ
    created_at            TIMESTAMPTZ
    updated_at            TIMESTAMPTZ

The final schema must define whether repeated application attempts are permitted and how they are identified.

The MVP may support multiple application attempts over time if historical preservation is required.

Use the following junction tables:

- `opportunity_contacts`
- `application_contacts`

Do not hardcode a single recruiter or hiring manager column into an application.

An application may involve multiple people and contacts.

## Application ownership

Every application belongs to exactly one tenant.

An application must reference an opportunity belonging to the same tenant.

---

# 11. Dynamic Career Pipeline

Do not hardcode application pipeline stages as database enums.

Use configurable pipeline entities.

## career.pipelines

A pipeline defines the application management workflow.

## career.pipeline_stages

A stage should support:

- Name
- Code
- Description
- Sort order
- Display color
- Stage classification
- Terminal stage indicator
- Outcome classification
- Active status

## Default application pipeline

1. Applied
2. Screening
3. Interview
4. Assessment
5. Final Interview
6. Offer Received
7. Accepted / Hired

Alternative terminal outcomes:

- Rejected
- Withdrawn
- Expired
- Position closed

Saved and shortlisted opportunities belong to the opportunity lifecycle rather than the application pipeline.

Users should be able to configure pipelines and stages.

Stage ordering must not imply that every company follows an identical hiring process.

## career.application_stage_history

Record every stage transition.

Support:

- Previous stage
- New stage
- Transition timestamp
- Initiating user or automation
- Transition reason
- Source of the transition

Avoid independently mutable duplicate application status fields that can contradict the current pipeline stage.

The physical design must ensure that an application's selected stage belongs to its selected pipeline and tenant.

## Analytics

The historical model should support:

- Application conversion rates
- Recruiter response rates
- Average response time
- Interview conversion rates
- Assessment conversion rates
- Offer conversion rates
- Time-to-hire
- Time spent per pipeline stage
- Application source effectiveness
- Compensation analysis

---

# 12. Interviews, Assessments and Offers

## Interviews

Support multiple interview rounds per application.

Proposed attributes:

- Application
- Interview type
- Round number
- Scheduled start
- Scheduled end
- Timezone
- Meeting URL
- Interview status
- Interview participants
- Private interview notes
- Preparation materials
- Follow-up tasks

## Assessments

Support:

- Technical assessment
- Coding challenge
- Take-home assignment
- Personality assessment
- Skills evaluation
- Assessment deadline
- Submission date
- Assessment status
- Assessment result
- Private supporting documents

## Offers

Support:

- Base salary
- Currency
- Salary frequency
- Compensation range
- Bonuses
- Benefits
- Employment type
- Work arrangement
- Proposed start date
- Offer expiry date
- Negotiation history
- Offer status
- Acceptance or rejection date

All compensation details and negotiations must remain tenant private.

Use precise decimal numeric types for monetary values.

---

# 13. Unified Activity and Communication Engine

Implement a centralized activity system rather than independent activity timelines for every module.

An activity may be associated with multiple related entities.

## engagement.activities

Support activity types such as:

- Email
- Phone call
- Meeting
- Interview
- Note
- Message
- Application submission
- Follow-up
- Status change
- Document submission
- AI-generated recommendation

Use explicit association tables:

- `activity_people`
- `activity_companies`
- `activity_contacts`
- `activity_opportunities`
- `activity_applications`

Prefer explicit junction tables over unrestricted polymorphic associations where database-level referential integrity is practical.

## Communications

    engagement
    ├── communication_threads
    ├── communication_messages
    └── communication_participants

Support:

- Inbound emails
- Outbound emails
- Email threading
- Sender and recipient associations
- Communication direction
- External message identifiers
- Message timestamps
- Related applications
- Related contacts
- Related companies

Prevent duplicate message ingestion using provider-specific identifiers scoped to the appropriate tenant and integration connection.

## Tasks and reminders

Support:

- Follow-up tasks
- Application deadlines
- Interview reminders
- Assessment deadlines
- Offer expiry reminders
- Manual tasks
- Automated tasks
- Priority
- Due date
- Completion date
- Status
- Related CRM entities

---

# 14. Document Management

Support private document storage for:

- Resumes
- Cover letters
- Portfolios
- Job descriptions
- Application attachments
- Technical assessments
- Offer letters
- Interview preparation materials

Use object storage for file contents and PostgreSQL for metadata.

Support:

- Document versions
- File names
- MIME types
- File size
- Storage object identifiers
- Content hashes
- Upload timestamps
- Application associations
- Document classification

Documents must not be publicly accessible by default.

Use tenant-scoped authorization and short-lived signed URLs where appropriate.

Do not store raw files directly in relational tables without a specific justified requirement.

---

# 15. Database Naming Convention

Establish a strict engineering convention called:

**Seekers Database Engineering Standard — SDBES**

All database identifiers must use lowercase snake_case.

## Naming standards

| Object | Format | Example |
|---|---|---|
| Database | snake_case | `seekers_db` |
| Schema | Singular domain name | `crm` |
| Table | Plural noun | `companies` |
| Column | Descriptive snake_case | `display_name` |
| Primary key | `id` | `id` |
| Foreign key | Referenced entity + `_id` | `company_id` |
| Boolean | `is_`, `has_`, `can_` | `is_active` |
| Timestamp | `_at` suffix | `created_at` |
| Date | `_date` suffix | `start_date` |
| Junction table | Combined descriptive entities | `application_contacts` |
| PK constraint | `pk_{table}` | `pk_companies` |
| FK constraint | `fk_{table}_{reference}` | `fk_contacts_person` |
| Unique constraint | `uq_{table}_{columns}` | `uq_contacts_tenant_person` |
| Index | `idx_{table}_{columns}` | `idx_contacts_tenant_followup` |
| Check constraint | `chk_{table}_{condition}` | `chk_offers_salary_range` |
| RLS policy | `rls_{table}_{purpose}` | `rls_contacts_tenant_isolation` |
| Trigger | `trg_{table}_{action}` | `trg_contacts_updated_at` |
| Function | Verb + noun | `get_tenant_context` |
| View | `vw_{description}` | `vw_application_summary` |
| Materialized view | `mv_{description}` | `mv_career_analytics` |

Respect PostgreSQL identifier length limits when constructing constraint and index names.

Avoid:

- CamelCase database identifiers
- PascalCase database identifiers
- `tbl_` prefixes
- `CompanyID`
- `companyId`
- Ambiguous column names such as `ref_id`
- Unnecessary generic polymorphic foreign keys

When multiple columns reference the same table, use role-specific foreign key names.

Examples:

- `parent_company_id`
- `employer_company_id`
- `agency_company_id`
- `client_company_id`
- `preferred_branch_id`

---

# 16. Primary Key Standard

Use PostgreSQL native UUID values for domain entity primary keys.

Prefer UUIDv7 because of its generally time-ordered characteristics and improved B-tree insertion locality compared with random UUIDv4.

PostgreSQL 18 standard:

    id UUID NOT NULL DEFAULT uuidv7(),

    CONSTRAINT pk_companies
        PRIMARY KEY (id)

For environments without native UUIDv7 support, use application-generated UUIDv7 or document an approved UUIDv4 fallback.

    id UUID NOT NULL DEFAULT gen_random_uuid()

Do not store UUID identifiers in VARCHAR columns.

Do not expose UUIDs as a substitute for access control.

UUIDv7 identifiers disclose approximate creation time.

Use UUID primary keys for independently addressable business entities.

Pure association tables may use composite primary keys where appropriate and explicitly documented.

---

# 17. Foreign Key Standard

Use the corresponding UUID data type for foreign keys.

Example:

    company_id UUID NOT NULL,

    CONSTRAINT fk_company_branches_company
        FOREIGN KEY (company_id)
        REFERENCES directory.companies (id)
        ON DELETE RESTRICT

Always use schema-qualified references in database migrations.

Foreign keys must be explicitly named.

## Tenant-to-global relationships

A normal UUID foreign key can reference an approved shared directory entity.

    FOREIGN KEY (company_id)
    REFERENCES directory.companies (id)

## Tenant-to-tenant relationships

Every relationship between tenant-owned records must enforce matching tenant ownership.

A single UUID foreign key is insufficient to prevent cross-tenant association.

Mandatory pattern:

    FOREIGN KEY (tenant_id, person_id)
    REFERENCES crm.people (tenant_id, id)

The parent table must expose an appropriate unique constraint:

    CONSTRAINT uq_people_tenant_id
        UNIQUE (tenant_id, id)

This prevents Tenant A from associating its contact with Tenant B's person record, even if the other record's UUID becomes known.

## Company branch integrity

A selected company branch must belong to the associated company.

Example:

    FOREIGN KEY (company_id, preferred_branch_id)
    REFERENCES directory.company_branches (company_id, id)

The referenced branch table must provide:

    UNIQUE (company_id, id)

Apply equivalent integrity enforcement to opportunity branches and person-company affiliations.

---

# 18. PostgreSQL Data Type Standards

| Data category | PostgreSQL type |
|---|---|
| Primary key | `UUID` |
| Foreign key | `UUID` |
| Short name | `VARCHAR(150)` |
| Full name | `VARCHAR(255)` |
| Email | `VARCHAR(254)` |
| Phone number | `VARCHAR(32)` |
| URL | `TEXT` |
| Description | `TEXT` |
| Boolean | `BOOLEAN` |
| Monetary amount | `NUMERIC(19,4)` |
| Currency code | `CHAR(3)` |
| Country code | `CHAR(2)` |
| Percentage | `NUMERIC(5,2)` |
| Score | `SMALLINT` |
| Sort order | `INTEGER` |
| Large counter | `BIGINT` |
| Date | `DATE` |
| Time | `TIME` |
| Event timestamp | `TIMESTAMPTZ` |
| Flexible metadata | `JSONB` |
| File size | `BIGINT` |
| IP address | `INET` |
| Vector embedding | `VECTOR(n)` |

Use NUMERIC rather than floating-point types for compensation, payments, subscription billing, and other monetary calculations.

Use TIMESTAMPTZ for actual events.

Use UTC as the standard database and application server timezone.

Convert timestamps to the subscriber's selected timezone at the presentation layer.

Use JSONB for metadata, extensibility, and external provider payloads.

Do not use JSONB as a substitute for properly normalized relational data.

---

# 19. Standard Table Column Ordering

Use consistent column ordering:

1. Primary identity
2. Tenant ownership
3. Foreign key relationships
4. Business attributes
5. Classification attributes
6. Control flags
7. Extensibility metadata
8. Audit columns
9. Soft deletion columns
10. Constraints

Example:

    id
    tenant_id
    person_id
    company_id
    name
    description
    status_id
    is_active
    metadata
    created_by
    updated_by
    created_at
    updated_at
    deleted_at
    deleted_by

Only include columns appropriate for the entity.

Avoid indiscriminately adding unnecessary audit fields or metadata columns to every table.

---

# 20. Standard PostgreSQL DDL Reference

The following examples establish the required implementation pattern.

## Platform tenants

    CREATE TABLE platform.tenants (
        id UUID NOT NULL DEFAULT uuidv7(),

        name VARCHAR(150) NOT NULL,
        slug VARCHAR(150) NOT NULL,

        is_active BOOLEAN NOT NULL DEFAULT TRUE,

        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

        CONSTRAINT pk_tenants
            PRIMARY KEY (id),

        CONSTRAINT uq_tenants_slug
            UNIQUE (slug)
    );

## Private people

    CREATE TABLE crm.people (
        id UUID NOT NULL DEFAULT uuidv7(),

        tenant_id UUID NOT NULL,

        first_name VARCHAR(100),
        middle_name VARCHAR(100),
        last_name VARCHAR(100),
        display_name VARCHAR(255) NOT NULL,

        is_active BOOLEAN NOT NULL DEFAULT TRUE,

        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

        CONSTRAINT pk_people
            PRIMARY KEY (id),

        CONSTRAINT uq_people_tenant_id
            UNIQUE (tenant_id, id),

        CONSTRAINT fk_people_tenant
            FOREIGN KEY (tenant_id)
            REFERENCES platform.tenants (id)
            ON DELETE RESTRICT
    );

## Private contacts

    CREATE TABLE crm.contacts (
        id UUID NOT NULL DEFAULT uuidv7(),

        tenant_id UUID NOT NULL,
        person_id UUID NOT NULL,

        relationship_status VARCHAR(50),
        relationship_score SMALLINT,

        last_contacted_at TIMESTAMPTZ,
        next_followup_at TIMESTAMPTZ,

        is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
        is_archived BOOLEAN NOT NULL DEFAULT FALSE,

        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

        CONSTRAINT pk_contacts
            PRIMARY KEY (id),

        CONSTRAINT uq_contacts_tenant_id
            UNIQUE (tenant_id, id),

        CONSTRAINT uq_contacts_tenant_person
            UNIQUE (tenant_id, person_id),

        CONSTRAINT fk_contacts_tenant
            FOREIGN KEY (tenant_id)
            REFERENCES platform.tenants (id)
            ON DELETE RESTRICT,

        CONSTRAINT fk_contacts_person
            FOREIGN KEY (tenant_id, person_id)
            REFERENCES crm.people (tenant_id, id)
            ON DELETE RESTRICT,

        CONSTRAINT chk_contacts_relationship_score
            CHECK (relationship_score BETWEEN 0 AND 100)
    );

These are reference definitions.

The final physical schema specification must provide complete dependency-aware definitions for all MVP entities, constraints, indexes, RLS policies, and migration sequencing.

Do not execute database migrations during this documentation task.

---

# 21. Audit and Timestamp Standards

For mutable business entities, use appropriate audit columns:

    created_by UUID
    updated_by UUID
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()

Where soft deletion is appropriate:

    deleted_at TIMESTAMPTZ
    deleted_by UUID

Do not duplicate deleted state with an `is_deleted` column unless explicitly justified.

Define how soft-deleted records affect unique constraints, searches, restoration, and eventual permanent deletion.

## Automatic timestamp trigger

    CREATE OR REPLACE FUNCTION platform.set_updated_at()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    AS $$
    BEGIN
        NEW.updated_at := now();
        RETURN NEW;
    END;
    $$;

Example usage:

    CREATE TRIGGER trg_contacts_updated_at
    BEFORE UPDATE ON crm.contacts
    FOR EACH ROW
    EXECUTE FUNCTION platform.set_updated_at();

Do not assume PostgreSQL automatically updates an updated_at column.

---

# 22. Indexing Standards

Use tenant_id as a leading index column where the expected query pattern is tenant scoped.

Example:

    CREATE INDEX idx_contacts_tenant_followup
    ON crm.contacts (
        tenant_id,
        next_followup_at
    )
    WHERE is_archived = FALSE;

Global directory lookup example:

    CREATE INDEX idx_companies_legal_name
    ON directory.companies (lower(legal_name));

## Index categories

- B-tree for relational identifiers and timestamps
- GIN for suitable JSONB and full-text search queries
- GiST for justified range or geographic queries
- HNSW for supported pgvector similarity search
- Partial indexes for active records and pending tasks
- Composite indexes for tenant-scoped query patterns
- Unique indexes for business-level uniqueness

PostgreSQL automatically creates indexes for primary key and unique constraints.

PostgreSQL does not automatically create indexes on the referencing side of foreign keys.

Avoid duplicate or redundant indexes.

Document expected query patterns before introducing indexes.

---

# 23. Row-Level Security

Row-Level Security is mandatory for all tenant-owned tables.

Example:

    ALTER TABLE crm.contacts
        ENABLE ROW LEVEL SECURITY;

    ALTER TABLE crm.contacts
        FORCE ROW LEVEL SECURITY;

Reusable tenant context function:

    CREATE OR REPLACE FUNCTION platform.current_tenant_id()
    RETURNS UUID
    LANGUAGE sql
    STABLE
    AS $$
        SELECT NULLIF(
            current_setting('app.tenant_id', TRUE),
            ''
        )::UUID;
    $$;

Example RLS policy:

    CREATE POLICY rls_contacts_tenant_isolation
    ON crm.contacts
    FOR ALL
    TO seekers_app
    USING (
        tenant_id = platform.current_tenant_id()
    )
    WITH CHECK (
        tenant_id = platform.current_tenant_id()
    );

The application backend must authenticate the user, validate tenant membership, and establish a trusted tenant context before executing tenant-scoped database operations.

Example transaction pattern:

    BEGIN;

    SELECT set_config('app.tenant_id', $1, TRUE);

    -- Execute tenant-scoped operations.

    COMMIT;

The context value must be passed using a parameterized database call.

## Mandatory RLS safeguards

- Use transaction-local tenant context.
- Validate membership before establishing tenant context.
- Never trust a tenant ID directly supplied by a browser.
- The application database role must not be a superuser.
- The application role must not own protected tables.
- The application role must not possess BYPASSRLS.
- Prevent arbitrary subscriber-controlled SQL execution.
- Use separate migration and application database roles.
- Implement restricted administrative roles.
- Ensure background workers establish authorized tenant context.
- Test connection pool reuse for tenant context leakage.
- Prevent cross-tenant foreign key associations.
- Review views, functions, and security-definer behavior.
- Fail closed when tenant context is missing.
- Ensure service-level authorization complements database isolation.

RLS is not a replacement for application-level authorization.

The application must implement both.

---

# 24. Deletion and Retention Standards

Default deletion behavior:

| Relationship | Behavior |
|---|---|
| Global company to tenant company | RESTRICT |
| Global company to branch | RESTRICT |
| Tenant to business records | RESTRICT |
| Person to contact | RESTRICT |
| Opportunity to application | RESTRICT |
| Application to stage history | RESTRICT |
| Optional attribution | SET NULL where appropriate |
| Pure junction records | CASCADE where appropriate |
| Disposable temporary records | CASCADE where appropriate |

Tenant account deletion must use a controlled data-purging workflow.

Do not implement unrestricted cascading deletion across the entire tenant.

The deletion specification must cover:

- Subscriber account deletion
- Data export
- Retention periods
- Soft deletion
- Permanent deletion
- Database backups
- Object storage deletion
- Vector embedding deletion
- Integration token revocation
- Cache invalidation
- Search index cleanup
- Automation termination
- Background job cancellation
- Audit log retention

Retention periods must be explicitly defined according to product requirements and applicable privacy obligations.

---

# 25. AI Intelligence Engine

Seekers should be designed as an AI-enabled career management platform.

AI capabilities should be implemented after the foundational CRM and career pipeline architecture.

## Proposed capabilities

- Job description analysis
- Resume-to-job compatibility evaluation
- Skills gap analysis
- Resume tailoring
- Cover letter generation
- Recruiter email classification
- Email-to-application association
- Application status detection
- Interview preparation
- Technical assessment preparation
- Follow-up recommendations
- Compensation comparison
- Career analytics
- Career progression recommendations

## AI architecture

    Private Tenant Data
            │
            ▼
    Data Ingestion and Retrieval
            │
            ▼
    Tenant-Scoped AI Orchestration
            │
            ├── Model Routing
            ├── RAG
            ├── Evaluation
            ├── Cost Tracking
            └── Observability
            │
            ▼
    AI Recommendations and Proposed Actions
            │
            ▼
    Human Review and Approval
            │
            ▼
    Authorized Execution

## AI engineering requirements

- Vendor-agnostic model integration
- Model routing
- Token and cost tracking
- Prompt versioning
- AI execution history
- Evaluation framework
- Structured model outputs
- Tenant-isolated retrieval
- Tenant-isolated vector search
- Human approval for consequential external actions
- Secure handling of resumes and communications
- Prompt injection resistance
- Integration tool permission enforcement
- AI auditability
- Configurable usage entitlements

AI models must not retrieve private records belonging to another tenant.

AI processing must not automatically promote private subscriber information into global company records.

Subscriber content must not be repurposed for cross-tenant model training or shared intelligence without an independently established and authorized policy.

---

# 26. Automation Engine

Design a configurable trigger-condition-action architecture.

## Trigger examples

- New recruiter email received
- New application created
- Pipeline stage changed
- Interview scheduled
- Follow-up deadline reached
- Assessment deadline approaching
- Offer received
- Subscription usage threshold reached

## Condition examples

- Application remains in Applied stage
- No recruiter response within a defined period
- Email sender matches a known contact
- Email is associated with an existing application
- Interview occurs within a configured time window
- Job opportunity matches subscriber preferences

## Action examples

- Create task
- Create reminder
- Generate AI recommendation
- Draft follow-up email
- Suggest application stage change
- Update authorized CRM records
- Send notification

Require human approval before consequential actions such as sending external messages or submitting applications unless a separately authorized automation explicitly permits the action.

Automation executions must be:

- Tenant scoped
- Auditable
- Idempotent where applicable
- Retryable
- Observable
- Permission checked
- Entitlement checked

Use a transactional outbox pattern for reliable event processing where justified.

---

# 27. External Integrations

Proposed integrations:

- Gmail
- Google Calendar
- Microsoft Outlook
- Microsoft Graph
- Microsoft Calendar
- Job platform imports where supported and authorized
- Resume and document imports
- Browser extension as a future capability

## Integration requirements

- OAuth-based authorization where supported
- Minimum required scopes
- Encrypted credential storage
- Secure token refresh
- Token revocation
- Provider-specific identifiers
- Incremental synchronization
- Idempotent imports
- Rate limit handling
- Retry policies
- Synchronization history
- Webhook validation
- Tenant-specific connections

Never expose integration access tokens to the frontend.

Avoid unauthorized scraping or automated actions that violate third-party platform requirements.

The MVP should support manual data entry before complex integration automation.

---

# 28. Subscription and Billing Architecture

Design subscription functionality independently of CRM ownership.

Potential feature entitlement categories:

- Number of active applications
- Number of CRM contacts
- Document storage limits
- AI evaluation allowance
- AI usage credits
- Email integrations
- Automation rules
- Advanced analytics
- Export capabilities

Specific pricing, free-tier limitations, billing provider, and commercial plans are not yet finalized.

Treat those as product decisions requiring approval.

Use a billing provider abstraction where practical.

Subscription cancellation must not automatically delete the tenant or its records.

Enforce feature limits through server-side authorization rather than frontend-only controls.

---

# 29. Proposed Technology Stack

| Component | Technology |
|---|---|
| Frontend | Vue 3 |
| Frontend language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn-vue |
| Backend | Node.js |
| Backend framework | NestJS |
| Primary database | PostgreSQL 18 |
| Primary keys | UUIDv7 |
| Vector search | pgvector |
| ORM | Drizzle ORM preferred; Prisma alternative |
| Queue | Redis and BullMQ |
| Caching | Redis |
| Object storage | S3-compatible storage |
| Authentication | To be finalized |
| API architecture | Modular REST API |
| AI orchestration | TypeScript or Python service |
| Email integrations | Gmail API and Microsoft Graph |
| Event architecture | Transactional outbox where justified |
| Deployment | Container-compatible infrastructure |

Vue is the intended frontend framework.

PostgreSQL and the hybrid shared-directory/private-tenant architecture are foundational design requirements.

Other framework selections should be recorded as proposed technical decisions until finalized.

Do not silently choose between competing authentication, ORM, hosting, or billing providers.

Document the available options, rationale, dependencies, and final approval requirements.

---

# 30. Application Architecture

Use a modular monolith initially.

Avoid premature microservices.

Organize the backend into independently structured business domains:

    backend
    ├── platform
    ├── authentication
    ├── tenancy
    ├── directory
    ├── reference
    ├── crm
    ├── career
    ├── engagement
    ├── integration
    ├── intelligence
    ├── automation
    ├── billing
    └── governance

Each domain should define its own:

- Entities
- Services
- Controllers
- Validation
- Authorization
- Repositories
- Business rules
- Events
- Tests

Maintain clear module boundaries.

Modules should be extractable into independent services later if operational scale requires it.

---

# 31. API Design Standards

Use a versioned REST API.

Proposed prefix:

`/api/v1/`

Example endpoints:

    GET    /api/v1/directory/companies
    GET    /api/v1/directory/companies/:id
    GET    /api/v1/directory/companies/:id/branches
    POST   /api/v1/directory/company-submissions

    GET    /api/v1/crm/companies
    POST   /api/v1/crm/companies
    GET    /api/v1/crm/companies/:id

    GET    /api/v1/crm/people
    POST   /api/v1/crm/people
    GET    /api/v1/crm/people/:id

    GET    /api/v1/crm/contacts
    POST   /api/v1/crm/contacts

    GET    /api/v1/career/opportunities
    POST   /api/v1/career/opportunities

    GET    /api/v1/career/applications
    POST   /api/v1/career/applications

    GET    /api/v1/career/pipelines
    POST   /api/v1/career/applications/:id/transitions

    GET    /api/v1/engagement/activities
    GET    /api/v1/engagement/tasks

## API requirements

- Authentication
- Tenant authorization
- Permission enforcement
- Input validation
- Consistent response formatting
- Consistent error structures
- Pagination
- Filtering
- Sorting
- Search
- Rate limiting
- Request correlation identifiers
- Auditability
- Idempotency where appropriate
- OpenAPI documentation

All endpoint examples are proposed interfaces rather than finalized API contracts.

---

# 32. UI/UX Architecture

The application should have a sophisticated, modern CRM interface.

Avoid generic, obviously AI-generated visual design.

Use a consistent design system, accessible components, responsive layouts, and meaningful information hierarchy.

## Proposed navigation

    WORKSPACE
    ├── Overview
    ├── Career Pipeline
    └── Opportunities

    RELATIONSHIPS
    ├── Companies
    ├── People
    └── Contacts

    ENGAGEMENT
    ├── Inbox
    ├── Interviews
    ├── Tasks
    ├── Documents
    └── Offers

    INTELLIGENCE
    ├── AI Assistant
    ├── Automations
    └── Analytics

    ACCOUNT
    ├── Settings
    ├── Integrations
    └── Subscription

## Core screens

- Registration and authentication
- User onboarding
- Career dashboard
- Company directory search
- Private company profile
- People directory
- Contact details
- Opportunity list
- Opportunity details
- Application list
- Kanban pipeline
- Application details
- Unified activity timeline
- Communication inbox
- Interview calendar
- Document library
- Task management
- Offer management
- AI assistant
- Analytics
- Subscription and billing
- Integration configuration

## Dashboard metrics

- Total applications
- Active applications
- Saved opportunities
- Interviews
- Pending assessments
- Offers
- Follow-ups due
- Response rates
- Conversion rates
- Average time-to-hire
- AI recommendations

## Company detail screen

Combine public company information with the subscriber's private CRM information.

Clearly distinguish:

- Shared organizational information
- Private company profile
- Private contacts
- Private opportunities
- Private applications
- Private communication history
- Private notes

## Pipeline interface

Use a configurable Kanban interface.

Support:

- Drag-and-drop stage transitions
- Filters
- Company filtering
- Priority filtering
- Stage management
- Opportunity associations
- Quick actions
- Activity indicators

Stage transitions must be validated by the backend and recorded in history.

---

# 33. Security Requirements

Implement defense in depth.

## Mandatory controls

- Authentication
- Tenant membership verification
- Server-side authorization
- PostgreSQL RLS
- Composite tenant foreign keys
- Least-privilege database roles
- Tenant-isolated object storage
- Tenant-isolated caching
- Tenant-isolated vector search
- Tenant-isolated background jobs
- Encrypted transport
- Secure credential storage
- Secret management
- Audit logging
- Input validation
- Rate limiting
- Secure session management
- Dependency scanning
- Database backup and recovery
- Controlled account deletion
- Data export capability

Never expose private tenant information through:

- Global directory search
- Search suggestions
- API errors
- Analytics
- AI retrieval
- Shared caches
- Background workers
- Document URLs
- Notifications
- Public company pages

Do not expose whether another subscriber has applied to, saved, contacted, or received an offer from a company.

## Privacy by design

Collect only necessary personal information.

Define privacy controls and retention policies before commercial launch.

Keep recruiter and contact data private, even when the information was initially sourced from a public professional profile.

Private tenant status must not be mistaken for automatic legal permission to collect or retain personal information.

---

# 34. Testing and Acceptance Requirements

## Database testing

- Primary key generation
- Foreign key enforcement
- Composite tenant foreign key enforcement
- Unique constraints
- Branch-company consistency
- Pipeline-stage consistency
- Audit timestamp updates
- Soft deletion behavior
- Migration ordering
- Migration upgrade behavior
- Backup and recovery procedures

## Mandatory cross-tenant negative tests

Create at least two independent test tenants.

Verify that Tenant A cannot:

- Read Tenant B's people.
- Read Tenant B's contacts.
- Read Tenant B's applications.
- Update Tenant B's records.
- Delete Tenant B's records.
- Associate its contact with Tenant B's person.
- Associate its application with Tenant B's opportunity.
- Associate its document with Tenant B's application.
- Use Tenant B's integration connection.
- Retrieve Tenant B's AI embeddings.
- Access Tenant B's files.
- Receive Tenant B's cached results.
- Execute automations under Tenant B's identity.
- Discover Tenant B's activity through shared company records.

Verify that:

- Both tenants can reference the same approved global company.
- Each tenant maintains independent private company profiles.
- Ordinary subscribers cannot directly modify global directory records.
- Unverified submissions are not visible to other tenants.
- Connection pooling does not leak tenant context.
- Missing tenant context fails closed.
- Subscription changes do not change tenant ownership.

## Application testing

- Unit tests
- Integration tests
- API contract tests
- End-to-end tests
- Authorization tests
- Migration tests
- Accessibility tests
- Performance tests
- AI evaluation tests
- Automation idempotency tests

Each implementation phase must have explicit acceptance criteria.

---

# 35. Development Roadmap

## Phase 0 — Planning and Engineering Foundation

- Complete documentation
- Finalize architectural decisions
- Establish project governance
- Establish database naming standards
- Define ERDs
- Define physical database specifications
- Define security model
- Define migration strategy
- Define acceptance criteria

## Phase 1 — Platform Foundation

- Project scaffolding
- Authentication
- User registration
- Tenant provisioning
- PostgreSQL configuration
- Database roles
- RLS foundation
- Migration infrastructure
- Reference data
- Testing infrastructure

## Phase 2 — Global Company Directory

- Companies
- Company branches
- Domains
- Aliases
- Company search
- Company submissions
- Verification workflow
- Duplicate detection
- Private tenant company profiles

## Phase 3 — CRM Relationships

- People
- Person emails
- Person phones
- Person profiles
- Contacts
- Contact roles
- Company affiliations
- Relationship timelines

## Phase 4 — Career Pipeline

- Opportunities
- Opportunity sources
- Applications
- Configurable pipelines
- Pipeline stages
- Stage transition history
- Kanban interface
- Application details

## Phase 5 — Engagement Management

- Unified activities
- Communications
- Interviews
- Assessments
- Tasks
- Reminders
- Documents
- Offers

## Phase 6 — External Integrations

- Gmail
- Outlook
- Calendar
- Email synchronization
- Message classification
- Application association

## Phase 7 — AI Intelligence

- AI orchestration
- Model configuration
- Job matching
- Resume analysis
- Interview preparation
- Career assistant
- AI recommendations
- Usage and cost tracking

## Phase 8 — Automation

- Event processing
- Automation rules
- Triggers
- Conditions
- Actions
- Human approval
- Execution monitoring

## Phase 9 — Commercial SaaS

- Subscription plans
- Feature entitlements
- Billing integration
- Usage metering
- Administrative governance
- Privacy and retention operations

## Phase 10 — Production Readiness

- Security validation
- Cross-tenant penetration testing
- Performance optimization
- Observability
- Backup and disaster recovery
- Deployment documentation
- Production operational procedures

The roadmap must identify MVP scope, phase dependencies, exit criteria, and deferred features.

---

# 36. Required Local Project Structure

Create the following directory structure on my Mac.

Target directory:

`~/Projects/seekers/`

    seekers/
    ├── README.md
    ├── CLAUDE.md
    ├── plan/
    │   ├── README.md
    │   ├── ROADMAP.md
    │   ├── DECISIONS.md
    │   ├── REQUIREMENTS.md
    │   └── specs/
    │       ├── 00-project-overview.md
    │       ├── 01-product-requirements.md
    │       ├── 02-system-architecture.md
    │       ├── 03-database-architecture.md
    │       ├── 04-database-naming-standards.md
    │       ├── 05-entity-relationship-model.md
    │       ├── 06-postgresql-schema-design.md
    │       ├── 07-multi-tenant-architecture.md
    │       ├── 08-security-and-rls.md
    │       ├── 09-global-company-directory.md
    │       ├── 10-people-and-contacts.md
    │       ├── 11-opportunities-and-applications.md
    │       ├── 12-pipeline-management.md
    │       ├── 13-activities-and-communications.md
    │       ├── 14-documents-and-interviews.md
    │       ├── 15-ai-intelligence-engine.md
    │       ├── 16-automation-engine.md
    │       ├── 17-external-integrations.md
    │       ├── 18-subscriptions-and-billing.md
    │       ├── 19-api-design.md
    │       ├── 20-ui-ux-design-system.md
    │       ├── 21-testing-and-quality.md
    │       ├── 22-deployment-and-infrastructure.md
    │       └── 23-implementation-phases.md
    └── docs/
        ├── architecture/
        ├── database/
        ├── api/
        └── milestones/

Create actual, detailed specification content in every Markdown file.

Do not create empty placeholders.

## Documentation standards

Every relevant specification should contain:

- Purpose
- Scope
- Requirements
- Architecture
- Business rules
- Entity definitions
- Relationships
- Constraints
- Security requirements
- Dependencies
- Implementation guidance
- Acceptance criteria
- Outstanding decisions
- References to related specifications

Include Mermaid diagrams for entity relationships, data flows, workflows, module dependencies, and architectural boundaries where appropriate.

The physical database specification should contain an entity inventory, column definitions, data types, constraints, indexes, cardinalities, deletion rules, and migration sequencing.

Planning specifications must remain separate from documentation of implemented features.

---

# 37. CLAUDE.md Engineering Governance

Create a root `CLAUDE.md` containing binding instructions for Claude Code.

## Engineering rules

1. Read `README.md`, `plan/README.md`, `plan/DECISIONS.md`, and relevant specifications before implementation.
2. Treat approved specifications as the architectural source of truth.
3. Follow a modular monolith architecture initially.
4. Use Vue 3 for the frontend.
5. Use PostgreSQL as the primary relational database.
6. Use native UUID identifiers and the approved UUIDv7 standard.
7. Follow the Seekers Database Engineering Standard.
8. Use explicit primary and foreign key constraints.
9. Enforce composite foreign keys for tenant-owned relationships.
10. Enforce PostgreSQL Row-Level Security.
11. Establish trusted tenant context for database operations.
12. Never share private subscriber data across tenants.
13. Share only approved public organizational master data.
14. Never create a global directory of individual people.
15. Separate tenant ownership from subscription entitlements.
16. Avoid hardcoded business classifications when configurable entities are appropriate.
17. Use version-controlled database migrations.
18. Avoid premature microservices.
19. Maintain clear domain boundaries.
20. Require automated testing and cross-tenant security tests.
21. Document architectural changes in `plan/DECISIONS.md`.
22. Update milestone documentation after each completed phase.
23. Preserve existing implementation history.
24. Do not silently introduce architectural deviations.
25. Request approval for material scope or architectural changes.
26. Do not introduce paid infrastructure or services without approval.
27. Never commit credentials, tokens, API keys, or other secrets.
28. Distinguish implemented features from planned features.

## Implementation protocol

For each development phase:

1. Review relevant specifications.
2. Inspect existing implementation.
3. Identify dependencies.
4. Define implementation scope.
5. Identify security implications.
6. Implement database migrations where required.
7. Implement domain services.
8. Implement API contracts.
9. Implement frontend features.
10. Execute automated tests.
11. Validate acceptance criteria.
12. Document implementation results.
13. Record known limitations.
14. Update milestone status.
15. Obtain approval before proceeding to the next major phase.

Do not begin unrestricted application implementation before foundational documentation is reviewed and approved.

---

# 38. Architectural Decision Register

Record the following foundational decisions in `plan/DECISIONS.md`.

| Decision | Status |
|---|---|
| Product name: Seekers | Selected |
| Product category: Career Relationship Management | Selected |
| Job-seeker-only authenticated end users | Required |
| Multi-tenant SaaS architecture | Required |
| Shared public company directory | Required |
| Shared public company branches | Required |
| Private tenant company profiles | Required |
| Private people and contacts | Required |
| Separate people and contact entities | Required |
| Person-company affiliation history | Required |
| Separate opportunities and applications | Required |
| Configurable career pipeline | Required |
| PostgreSQL database | Required |
| UUID-based PK and FK standard | Required |
| PostgreSQL 18 and native UUIDv7 | Proposed standard |
| Domain-based PostgreSQL schemas | Proposed standard |
| Composite tenant foreign keys | Required |
| PostgreSQL RLS | Required |
| Vue 3 frontend | Selected |
| Modular monolith | Proposed architecture |
| NestJS backend | Proposed |
| Drizzle ORM | Proposed |
| pgvector | Proposed |
| Redis and BullMQ | Proposed |
| S3-compatible storage | Proposed |
| Authentication provider | Outstanding |
| Hosting provider | Outstanding |
| Billing provider | Outstanding |
| Commercial pricing | Outstanding |
| Brand trademark and domain availability | Outstanding |
| Data retention periods | Outstanding |
| Global company moderation policy details | Outstanding |
| Provisional company physical implementation | Outstanding |
| Final MVP feature boundaries | Requires review |

Do not treat every proposed technology as explicitly approved.

Preserve foundational architectural requirements while clearly identifying unresolved implementation choices.

---

# 39. Final Execution Deliverables

Complete the following within Work:

1. Inspect the target local project directory.
2. Create the Seekers project folder if it does not exist.
3. Create the full planning and specification directory structure.
4. Generate detailed Markdown content for every specification.
5. Create the engineering governance instructions for Claude Code.
6. Generate conceptual and logical ERDs.
7. Produce the physical PostgreSQL schema specification.
8. Document UUID, PK, FK, RLS, indexing, and naming standards.
9. Document the hybrid global directory/private tenant architecture.
10. Document the complete entity hierarchy.
11. Define MVP scope and implementation milestones.
12. Identify unresolved decisions.
13. Review consistency across all specifications.
14. Verify that generated files are not empty.
15. Verify the actual local filesystem paths.
16. Provide a final file tree and documentation summary.

If local Mac filesystem access is unavailable, disclose that limitation and provide a portable documentation folder or archive instead.

Do not claim to have created local Mac files without verifying their existence.

Do not deploy infrastructure, install dependencies, create a production database, or implement application features during this task.

The final deliverable is a complete, coherent, implementation-ready Seekers SaaS engineering specification package that Claude Code can use as its source of truth.