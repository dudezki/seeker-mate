# Physical PostgreSQL schema design

## Purpose, scope and approval status

Dependency-aware proposed physical baseline for the manual career CRM MVP (roadmap phases 1–4), including directory moderation and foundational governance. The supplied master specification is preserved verbatim in [the source](../sources/master-project-specification-v1.0.md). This design resolves outstanding physical questions as **proposals requiring review**, not as already approved architecture. It is SQL documentation, not migrations or implemented software. PostgreSQL 18 is the proposed standard; its native `uuidv7()` is used below. No database has been created and none of this SQL has been executed.

This specification gives complete column and constraint declarations for the proposed MVP entities; deferred entities have an explicit inventory and need phase-specific physical design before implementation. PostgreSQL schema namespaces organize domains; isolation is enforced by permissions, RLS and ownership FKs.

## Shared conventions and deletion rules

Entity `id` is UUID NOT NULL DEFAULT uuidv7(); pure joins have documented composite keys. Every tenant entity includes non-null tenant_id, a tenant FK and unique(tenant_id,id). Mutable entity rows have created_at and updated_at; the trigger below maintains updated_at. Joins omit meaningless timestamps; append-only events omit updated_at. FKs are schema-qualified and explicitly named. Money uses numeric(19,4), actual events timestamptz in UTC. Currency codes are explicit natural-code FK exceptions to UUID entity references, referencing a UUID-keyed reference catalogue.

ON DELETE RESTRICT is the default, including tenant ownership and business history. Only disposable association edges use CASCADE. No cross-tenant purge cascade exists. Users are disabled/anonymized according to retention policy rather than deleting actors behind audit history. Archive flags preserve uniqueness: an archived relationship still reserves (tenant_id, company_id), and archived contacts reserve (tenant_id,person_id). Restore changes flags; it does not duplicate identities. Hard purge is a separately authorized child-first workflow with backup/objects/vectors/tokens/cache cleanup. Retention durations remain undecided.

Optional tenant FKs use MATCH SIMPLE intentionally: tenant_id is never nullable and a null target means no association. They cannot bypass ownership when the target is populated. Do not use MATCH FULL on (non-null tenant_id, nullable target_id). User actor FKs reference platform identity; current membership and capabilities are service checks, while CRM parent FKs always include tenant_id.

## Schema dependency and migration sequencing

1. Validate PostgreSQL 18 decision; create migration owner and non-owner seekers_app, seekers_directory_reader, seekers_directory_reviewer, seekers_governance roles. No login credentials are defined here. Deny public schema creation; restrict search_path and grants.
2. Create logical schemas: platform, reference, directory, crm, career, engagement, integration, intelligence, billing, governance. Empty future namespaces grant no access.
3. Create context/timestamp functions, then platform users, profiles, tenants, membership, preferences, settings.
4. Reference countries → regions → cities, currencies and classification tables.
5. Directory companies → branches/domains/aliases/relationships; private tenant_companies.
6. Governance submissions/corrections/evidence/verification/merge history and privacy/audit tables.
7. CRM people → channels/profiles/types/roles → contacts → role assignments/affiliations.
8. Career opportunities/sources, pipelines/stages, applications/contact joins/history.
9. Install branch integrity and timestamp triggers, indexes, RLS enable/force/policies and minimal grants in the same deployment transaction; seed approved shared reference records and per-tenant default stages through versioned procedures.
10. Validate constraints and catalog coverage; execute real-role isolation, branch and stage tests. Record migration checksum and forward-fix/rollback strategy. No runtime access before constraints/policies/grants are established.

Do not place secrets, paid provider resources, or unapproved extension installation in a migration. pgvector is deferred to the AI phase. A later schema change gets a new version; never rewrite deployed migrations.

## MVP entity definitions

For each table below the SQL block lists all columns, nullability, defaults, named constraints and deletion actions. The ownership column establishes cardinality: each tenant child belongs to one tenant; target FK NOT NULL means exactly one parent and nullable means zero or one. Parent-to-child is many unless uniqueness narrows it. Additional association/entity cardinalities appear in [the ERD](05-entity-relationship-model.md). Index declarations follow the tables.

### platform.users — phase 1

Authenticated job-seeker identity; recruiters remain crm.people. Ownership/access class: **identity**.

```sql
CREATE TABLE platform.users (
    id uuid NOT NULL DEFAULT uuidv7(),
    auth_subject varchar(255) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_auth_subject UNIQUE (auth_subject)
);
```

### platform.user_profiles — phase 1

User-owned display and locale profile. Ownership/access class: **identity**.

```sql
CREATE TABLE platform.user_profiles (
    id uuid NOT NULL DEFAULT uuidv7(),
    user_id uuid NOT NULL,
    display_name varchar(255) NOT NULL,
    timezone varchar(100) NOT NULL DEFAULT 'UTC',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_user_profiles PRIMARY KEY (id),
    CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_user_profiles_user UNIQUE (user_id)
);
```

### platform.tenants — phase 1

Stable private ownership boundary independent of subscription. Ownership/access class: **tenant_root**.

```sql
CREATE TABLE platform.tenants (
    id uuid NOT NULL DEFAULT uuidv7(),
    name varchar(150) NOT NULL,
    slug varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_tenants PRIMARY KEY (id),
    CONSTRAINT uq_tenants_slug UNIQUE (slug)
);
```

### platform.tenant_members — phase 1

Membership; initially one personal owner, no collaborative UI. Ownership/access class: **tenant**.

```sql
CREATE TABLE platform.tenant_members (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    member_role varchar(50) NOT NULL DEFAULT 'owner',
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_tenant_members PRIMARY KEY (id),
    CONSTRAINT uq_tenant_members_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_tenant_members_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_tenant_members_user FOREIGN KEY (user_id) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_tenant_members_tenant_user UNIQUE (tenant_id, user_id)
);
```

### platform.user_preferences — phase 1

User-owned preferences, not private recruiter identities. Ownership/access class: **identity**.

```sql
CREATE TABLE platform.user_preferences (
    id uuid NOT NULL DEFAULT uuidv7(),
    user_id uuid NOT NULL,
    preference_key varchar(100) NOT NULL,
    preference_value jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_user_preferences PRIMARY KEY (id),
    CONSTRAINT fk_user_preferences_user FOREIGN KEY (user_id) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_user_preferences_user_key UNIQUE (user_id, preference_key)
);
```

### platform.platform_settings — phase 1

Non-secret platform configuration accessible only through privileged service. Ownership/access class: **restricted**.

```sql
CREATE TABLE platform.platform_settings (
    id uuid NOT NULL DEFAULT uuidv7(),
    setting_key varchar(100) NOT NULL,
    setting_value jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_platform_settings PRIMARY KEY (id),
    CONSTRAINT uq_platform_settings_key UNIQUE (setting_key)
);
```

### reference.countries — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.countries (
    id uuid NOT NULL DEFAULT uuidv7(),
    code char(2) NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_countries PRIMARY KEY (id),
    CONSTRAINT uq_countries_code UNIQUE (code)
);
```

### reference.regions — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.regions (
    id uuid NOT NULL DEFAULT uuidv7(),
    country_id uuid NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_regions PRIMARY KEY (id),
    CONSTRAINT fk_regions_country FOREIGN KEY (country_id) REFERENCES reference.countries(id) ON DELETE RESTRICT,
    CONSTRAINT uq_regions_country_id UNIQUE (country_id, id)
);
```

### reference.cities — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.cities (
    id uuid NOT NULL DEFAULT uuidv7(),
    country_id uuid NOT NULL,
    region_id uuid,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_cities PRIMARY KEY (id),
    CONSTRAINT fk_cities_country FOREIGN KEY (country_id) REFERENCES reference.countries(id) ON DELETE RESTRICT,
    CONSTRAINT fk_cities_region FOREIGN KEY (country_id, region_id) REFERENCES reference.regions(country_id, id) ON DELETE RESTRICT,
    CONSTRAINT uq_cities_country_id UNIQUE (country_id, id),
    CONSTRAINT uq_cities_region_id UNIQUE (region_id, id)
);
```

### reference.currencies — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.currencies (
    id uuid NOT NULL DEFAULT uuidv7(),
    code char(3) NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_currencies PRIMARY KEY (id),
    CONSTRAINT uq_currencies_code UNIQUE (code)
);
```

### reference.industries — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.industries (
    id uuid NOT NULL DEFAULT uuidv7(),
    code varchar(100) NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_industries PRIMARY KEY (id),
    CONSTRAINT uq_industries_code UNIQUE (code)
);
```

### reference.job_titles — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.job_titles (
    id uuid NOT NULL DEFAULT uuidv7(),
    name varchar(255) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_job_titles PRIMARY KEY (id)
);
```

### reference.job_sources — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.job_sources (
    id uuid NOT NULL DEFAULT uuidv7(),
    code varchar(100) NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_job_sources PRIMARY KEY (id),
    CONSTRAINT uq_job_sources_code UNIQUE (code)
);
```

### reference.employment_types — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.employment_types (
    id uuid NOT NULL DEFAULT uuidv7(),
    code varchar(100) NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_employment_types PRIMARY KEY (id),
    CONSTRAINT uq_employment_types_code UNIQUE (code)
);
```

### reference.work_arrangements — phase 1

Platform-maintained shared reference catalogue. Ownership/access class: **shared**.

```sql
CREATE TABLE reference.work_arrangements (
    id uuid NOT NULL DEFAULT uuidv7(),
    code varchar(100) NOT NULL,
    name varchar(150) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_work_arrangements PRIMARY KEY (id),
    CONSTRAINT uq_work_arrangements_code UNIQUE (code)
);
```

### directory.companies — phase 2

Approved shared public organization identity, not a subscriber account. Ownership/access class: **directory**.

```sql
CREATE TABLE directory.companies (
    id uuid NOT NULL DEFAULT uuidv7(),
    parent_company_id uuid,
    industry_id uuid,
    legal_name varchar(255),
    display_name varchar(255) NOT NULL,
    slug varchar(255) NOT NULL,
    website text,
    logo_url text,
    description text,
    linkedin_url text,
    careers_url text,
    verification_status varchar(50) NOT NULL DEFAULT 'pending',
    verified_at timestamptz,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_companies PRIMARY KEY (id),
    CONSTRAINT fk_companies_parent FOREIGN KEY (parent_company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_companies_industry FOREIGN KEY (industry_id) REFERENCES reference.industries(id) ON DELETE RESTRICT,
    CONSTRAINT uq_companies_slug UNIQUE (slug),
    CONSTRAINT chk_companies_not_self_parent CHECK (parent_company_id IS NULL OR parent_company_id <> id),
    CONSTRAINT chk_companies_verification CHECK (verification_status IN ('pending','verified','rejected','stale','retired','merged')),
    CONSTRAINT chk_companies_verified_at CHECK (verification_status <> 'verified' OR verified_at IS NOT NULL)
);
```

### directory.company_branches — phase 2

Public branch belonging to exactly one directory company. Ownership/access class: **directory**.

```sql
CREATE TABLE directory.company_branches (
    id uuid NOT NULL DEFAULT uuidv7(),
    company_id uuid NOT NULL,
    country_id uuid NOT NULL,
    region_id uuid,
    city_id uuid,
    branch_name varchar(255) NOT NULL,
    branch_type varchar(100),
    address_line_1 varchar(255),
    address_line_2 varchar(255),
    postal_code varchar(20),
    latitude numeric(9,6),
    longitude numeric(9,6),
    is_headquarters boolean NOT NULL DEFAULT false,
    verification_status varchar(50) NOT NULL DEFAULT 'pending',
    verified_at timestamptz,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_branches PRIMARY KEY (id),
    CONSTRAINT fk_company_branches_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_branches_country FOREIGN KEY (country_id) REFERENCES reference.countries(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_branches_region FOREIGN KEY (country_id, region_id) REFERENCES reference.regions(country_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_branches_city_country FOREIGN KEY (country_id, city_id) REFERENCES reference.cities(country_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_branches_city_region FOREIGN KEY (region_id, city_id) REFERENCES reference.cities(region_id, id) ON DELETE RESTRICT,
    CONSTRAINT uq_company_branches_company_id UNIQUE (company_id, id),
    CONSTRAINT chk_company_branches_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_company_branches_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);
```

### directory.company_domains — phase 2

Approved organizational domain/alias; not globally unique identity evidence. Ownership/access class: **directory**.

```sql
CREATE TABLE directory.company_domains (
    id uuid NOT NULL DEFAULT uuidv7(),
    company_id uuid NOT NULL,
    domain varchar(253) NOT NULL,
    source_url text,
    is_verified boolean NOT NULL DEFAULT false,
    verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_domains PRIMARY KEY (id),
    CONSTRAINT fk_company_domains_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT
);
```

### directory.company_aliases — phase 2

Approved organizational domain/alias; not globally unique identity evidence. Ownership/access class: **directory**.

```sql
CREATE TABLE directory.company_aliases (
    id uuid NOT NULL DEFAULT uuidv7(),
    company_id uuid NOT NULL,
    alias varchar(255) NOT NULL,
    alias_type varchar(100),
    source_url text,
    is_verified boolean NOT NULL DEFAULT false,
    verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_aliases PRIMARY KEY (id),
    CONSTRAINT fk_company_aliases_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT
);
```

### directory.company_relationships — phase 2

Publicly sourced relationship; confidential relationships are excluded. Ownership/access class: **directory**.

```sql
CREATE TABLE directory.company_relationships (
    id uuid NOT NULL DEFAULT uuidv7(),
    company_id uuid NOT NULL,
    related_company_id uuid NOT NULL,
    relationship_type varchar(100) NOT NULL,
    source_url text NOT NULL,
    verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_relationships PRIMARY KEY (id),
    CONSTRAINT fk_company_relationships_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_relationships_related_company FOREIGN KEY (related_company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT chk_company_relationships_not_self CHECK (company_id <> related_company_id)
);
```

### crm.tenant_companies — phase 2

Stable private account; provisional row becomes resolved without changing id. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.tenant_companies (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    company_id uuid,
    preferred_branch_id uuid,
    provisional_name varchar(255),
    resolution_status varchar(50) NOT NULL DEFAULT 'provisional',
    custom_display_name varchar(255),
    relationship_status varchar(100),
    priority smallint,
    interest_level smallint,
    target_salary numeric(19,4),
    currency_code char(3),
    personal_rating smallint,
    is_favorite boolean NOT NULL DEFAULT false,
    is_archived boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_tenant_companies PRIMARY KEY (id),
    CONSTRAINT uq_tenant_companies_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_tenant_companies_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_tenant_companies_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_tenant_companies_branch FOREIGN KEY (company_id, preferred_branch_id) REFERENCES directory.company_branches(company_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_tenant_companies_currency FOREIGN KEY (currency_code) REFERENCES reference.currencies(code) ON DELETE RESTRICT,
    CONSTRAINT uq_tenant_companies_tenant_company UNIQUE (tenant_id, company_id),
    CONSTRAINT chk_tenant_companies_resolution CHECK ((resolution_status = 'provisional' AND company_id IS NULL AND provisional_name IS NOT NULL AND length(btrim(provisional_name)) > 0 AND preferred_branch_id IS NULL) OR (resolution_status = 'resolved' AND company_id IS NOT NULL)),
    CONSTRAINT chk_tenant_companies_salary CHECK (target_salary IS NULL OR (target_salary >= 0 AND currency_code IS NOT NULL))
);
```

### governance.company_submissions — phase 2

Private submission snapshot, moderation status and eventual resolution. Ownership/access class: **tenant**.

```sql
CREATE TABLE governance.company_submissions (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    tenant_company_id uuid NOT NULL,
    resolved_company_id uuid,
    submitted_by uuid NOT NULL,
    public_details jsonb NOT NULL,
    status varchar(50) NOT NULL DEFAULT 'pending',
    reviewed_at timestamptz,
    reviewed_by uuid,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_submissions PRIMARY KEY (id),
    CONSTRAINT uq_company_submissions_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_company_submissions_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_submissions_tenant_company FOREIGN KEY (tenant_id, tenant_company_id) REFERENCES crm.tenant_companies(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_submissions_resolved_company FOREIGN KEY (resolved_company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_submissions_submitter FOREIGN KEY (submitted_by) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_submissions_reviewer FOREIGN KEY (reviewed_by) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### governance.company_change_requests — phase 2

Private proposed public-fact correction, not raw CRM content. Ownership/access class: **tenant**.

```sql
CREATE TABLE governance.company_change_requests (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    company_id uuid NOT NULL,
    submitted_by uuid NOT NULL,
    proposed_changes jsonb NOT NULL,
    status varchar(50) NOT NULL DEFAULT 'pending',
    reviewed_by uuid,
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_change_requests PRIMARY KEY (id),
    CONSTRAINT uq_company_change_requests_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_company_change_requests_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_change_requests_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_change_requests_submitter FOREIGN KEY (submitted_by) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_change_requests_reviewer FOREIGN KEY (reviewed_by) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### governance.company_data_sources — phase 2

Restricted evidence provenance with source rights and retrieval time. Ownership/access class: **restricted**.

```sql
CREATE TABLE governance.company_data_sources (
    id uuid NOT NULL DEFAULT uuidv7(),
    company_id uuid NOT NULL,
    source_url text NOT NULL,
    source_name varchar(255) NOT NULL,
    rights_basis text NOT NULL,
    retrieved_at timestamptz NOT NULL,
    evidence_summary text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_data_sources PRIMARY KEY (id),
    CONSTRAINT uq_company_data_sources_company_id UNIQUE (company_id, id),
    CONSTRAINT fk_company_data_sources_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT
);
```

### governance.company_verifications — phase 2

Restricted immutable verification evidence and reviewer decision. Ownership/access class: **restricted**.

```sql
CREATE TABLE governance.company_verifications (
    id uuid NOT NULL DEFAULT uuidv7(),
    company_id uuid NOT NULL,
    data_source_id uuid NOT NULL,
    reviewer_id uuid NOT NULL,
    verification_scope text NOT NULL,
    outcome varchar(50) NOT NULL,
    verified_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_verifications PRIMARY KEY (id),
    CONSTRAINT fk_company_verifications_company FOREIGN KEY (company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_verifications_source FOREIGN KEY (company_id, data_source_id) REFERENCES governance.company_data_sources(company_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_verifications_reviewer FOREIGN KEY (reviewer_id) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### governance.company_merge_history — phase 2

Restricted append-only mapping for explicit directory merges. Ownership/access class: **restricted**.

```sql
CREATE TABLE governance.company_merge_history (
    id uuid NOT NULL DEFAULT uuidv7(),
    source_company_id uuid NOT NULL,
    target_company_id uuid NOT NULL,
    merged_by uuid NOT NULL,
    reason text NOT NULL,
    merged_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_company_merge_history PRIMARY KEY (id),
    CONSTRAINT fk_company_merge_history_source FOREIGN KEY (source_company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_merge_history_target FOREIGN KEY (target_company_id) REFERENCES directory.companies(id) ON DELETE RESTRICT,
    CONSTRAINT fk_company_merge_history_actor FOREIGN KEY (merged_by) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_company_merge_history_source UNIQUE (source_company_id),
    CONSTRAINT chk_company_merge_history_different CHECK (source_company_id <> target_company_id)
);
```

### governance.audit_logs — phase 1

Tenant-scoped immutable event; platform-only events use restricted logging channel. Ownership/access class: **tenant**.

```sql
CREATE TABLE governance.audit_logs (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    actor_user_id uuid,
    action varchar(150) NOT NULL,
    target_schema varchar(100),
    target_type varchar(100),
    target_label varchar(255),
    outcome varchar(50) NOT NULL,
    correlation_id uuid NOT NULL,
    safe_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_audit_logs PRIMARY KEY (id),
    CONSTRAINT uq_audit_logs_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_audit_logs_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_user_id) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### governance.security_events — phase 1

Tenant-scoped immutable event; platform-only events use restricted logging channel. Ownership/access class: **tenant**.

```sql
CREATE TABLE governance.security_events (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    actor_user_id uuid,
    action varchar(150) NOT NULL,
    target_schema varchar(100),
    target_type varchar(100),
    target_label varchar(255),
    outcome varchar(50) NOT NULL,
    correlation_id uuid NOT NULL,
    safe_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_security_events PRIMARY KEY (id),
    CONSTRAINT uq_security_events_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_security_events_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_security_events_actor FOREIGN KEY (actor_user_id) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### governance.data_export_requests — phase 1

Controlled privacy workflow; cancellation and retention approvals apply. Ownership/access class: **tenant**.

```sql
CREATE TABLE governance.data_export_requests (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    requested_by uuid NOT NULL,
    status varchar(50) NOT NULL DEFAULT 'requested',
    completed_at timestamptz,
    expires_at timestamptz,
    failure_code varchar(100),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_data_export_requests PRIMARY KEY (id),
    CONSTRAINT uq_data_export_requests_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_data_export_requests_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_data_export_requests_requester FOREIGN KEY (requested_by) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### governance.data_deletion_requests — phase 1

Controlled privacy workflow; cancellation and retention approvals apply. Ownership/access class: **tenant**.

```sql
CREATE TABLE governance.data_deletion_requests (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    requested_by uuid NOT NULL,
    status varchar(50) NOT NULL DEFAULT 'requested',
    completed_at timestamptz,
    expires_at timestamptz,
    failure_code varchar(100),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_data_deletion_requests PRIMARY KEY (id),
    CONSTRAINT uq_data_deletion_requests_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_data_deletion_requests_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_data_deletion_requests_requester FOREIGN KEY (requested_by) REFERENCES platform.users(id) ON DELETE RESTRICT
);
```

### crm.people — phase 3

Private individual identity; no global people directory. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.people (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    first_name varchar(100),
    middle_name varchar(100),
    last_name varchar(100),
    display_name varchar(255) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_people PRIMARY KEY (id),
    CONSTRAINT uq_people_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_people_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT
);
```

### crm.person_emails — phase 3

Multiple private contact channels per person. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.person_emails (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    person_id uuid NOT NULL,
    email varchar(254) NOT NULL,
    label varchar(100),
    is_primary boolean NOT NULL DEFAULT false,
    is_verified boolean NOT NULL DEFAULT false,
    verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_person_emails PRIMARY KEY (id),
    CONSTRAINT uq_person_emails_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_person_emails_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_person_emails_person FOREIGN KEY (tenant_id, person_id) REFERENCES crm.people(tenant_id, id) ON DELETE RESTRICT
);
```

### crm.person_phones — phase 3

Multiple private contact channels per person. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.person_phones (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    person_id uuid NOT NULL,
    phone_number varchar(32) NOT NULL,
    label varchar(100),
    is_primary boolean NOT NULL DEFAULT false,
    is_verified boolean NOT NULL DEFAULT false,
    verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_person_phones PRIMARY KEY (id),
    CONSTRAINT uq_person_phones_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_person_phones_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_person_phones_person FOREIGN KEY (tenant_id, person_id) REFERENCES crm.people(tenant_id, id) ON DELETE RESTRICT
);
```

### crm.person_profiles — phase 3

Multiple tenant-private professional profile URLs. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.person_profiles (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    person_id uuid NOT NULL,
    profile_type varchar(100) NOT NULL,
    profile_url text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_person_profiles PRIMARY KEY (id),
    CONSTRAINT uq_person_profiles_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_person_profiles_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_person_profiles_person FOREIGN KEY (tenant_id, person_id) REFERENCES crm.people(tenant_id, id) ON DELETE RESTRICT
);
```

### crm.contact_types — phase 3

Tenant-configurable classification; template labels seeded per tenant. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.contact_types (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    code varchar(100) NOT NULL,
    name varchar(150) NOT NULL,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_contact_types PRIMARY KEY (id),
    CONSTRAINT uq_contact_types_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_contact_types_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT uq_contact_types_tenant_code UNIQUE (tenant_id, code)
);
```

### crm.contact_roles — phase 3

Tenant-configurable classification; template labels seeded per tenant. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.contact_roles (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    code varchar(100) NOT NULL,
    name varchar(150) NOT NULL,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_contact_roles PRIMARY KEY (id),
    CONSTRAINT uq_contact_roles_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_contact_roles_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT uq_contact_roles_tenant_code UNIQUE (tenant_id, code)
);
```

### crm.contacts — phase 3

Private relationship with a person, independent of applications. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.contacts (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    person_id uuid NOT NULL,
    contact_type_id uuid,
    relationship_status varchar(100),
    relationship_score smallint,
    last_contacted_at timestamptz,
    next_followup_at timestamptz,
    is_favorite boolean NOT NULL DEFAULT false,
    is_archived boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_contacts PRIMARY KEY (id),
    CONSTRAINT uq_contacts_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_contacts_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_contacts_person FOREIGN KEY (tenant_id, person_id) REFERENCES crm.people(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_contacts_type FOREIGN KEY (tenant_id, contact_type_id) REFERENCES crm.contact_types(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT uq_contacts_tenant_person UNIQUE (tenant_id, person_id),
    CONSTRAINT chk_contacts_score CHECK (relationship_score IS NULL OR relationship_score BETWEEN 0 AND 100)
);
```

### crm.contact_role_assignments — phase 3

Proposed necessary multi-role join; no global role list of people. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.contact_role_assignments (
    tenant_id uuid NOT NULL,
    contact_id uuid NOT NULL,
    contact_role_id uuid NOT NULL,
    CONSTRAINT pk_contact_role_assignments PRIMARY KEY (tenant_id, contact_id, contact_role_id),
    CONSTRAINT fk_contact_role_assignments_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_contact_role_assignments_contact FOREIGN KEY (tenant_id, contact_id) REFERENCES crm.contacts(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_contact_role_assignments_role FOREIGN KEY (tenant_id, contact_role_id) REFERENCES crm.contact_roles(tenant_id, id) ON DELETE RESTRICT
);
```

### crm.person_company_affiliations — phase 3

Historical private person-company employment or professional role. Ownership/access class: **tenant**.

```sql
CREATE TABLE crm.person_company_affiliations (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    person_id uuid NOT NULL,
    tenant_company_id uuid NOT NULL,
    company_branch_id uuid,
    job_title varchar(255),
    department varchar(150),
    start_date date,
    end_date date,
    is_current boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_person_company_affiliations PRIMARY KEY (id),
    CONSTRAINT uq_person_company_affiliations_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_person_company_affiliations_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_person_company_affiliations_person FOREIGN KEY (tenant_id, person_id) REFERENCES crm.people(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_person_company_affiliations_company FOREIGN KEY (tenant_id, tenant_company_id) REFERENCES crm.tenant_companies(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_person_company_affiliations_branch FOREIGN KEY (company_branch_id) REFERENCES directory.company_branches(id) ON DELETE RESTRICT,
    CONSTRAINT chk_person_company_affiliations_dates CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);
```

### career.opportunities — phase 4

Private opening saved/evaluated before any application. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.opportunities (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    tenant_company_id uuid NOT NULL,
    company_branch_id uuid,
    employment_type_id uuid,
    work_arrangement_id uuid,
    job_title varchar(255) NOT NULL,
    job_description text,
    salary_min numeric(19,4),
    salary_max numeric(19,4),
    currency_code char(3),
    job_url text,
    closing_date date,
    opportunity_status varchar(100) NOT NULL DEFAULT 'saved',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_opportunities PRIMARY KEY (id),
    CONSTRAINT uq_opportunities_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_opportunities_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunities_company FOREIGN KEY (tenant_id, tenant_company_id) REFERENCES crm.tenant_companies(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunities_branch FOREIGN KEY (company_branch_id) REFERENCES directory.company_branches(id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunities_employment FOREIGN KEY (employment_type_id) REFERENCES reference.employment_types(id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunities_arrangement FOREIGN KEY (work_arrangement_id) REFERENCES reference.work_arrangements(id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunities_currency FOREIGN KEY (currency_code) REFERENCES reference.currencies(code) ON DELETE RESTRICT,
    CONSTRAINT chk_opportunities_salary_range CHECK ((salary_min IS NULL OR salary_min >= 0) AND (salary_max IS NULL OR salary_max >= 0) AND (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max)),
    CONSTRAINT chk_opportunities_currency CHECK ((salary_min IS NULL AND salary_max IS NULL) OR currency_code IS NOT NULL)
);
```

### career.opportunity_sources — phase 4

Multiple provenance sources for one tenant-private opening. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.opportunity_sources (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    opportunity_id uuid NOT NULL,
    job_source_id uuid NOT NULL,
    source_url text,
    external_reference varchar(255),
    discovered_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_opportunity_sources PRIMARY KEY (id),
    CONSTRAINT uq_opportunity_sources_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_opportunity_sources_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunity_sources_opportunity FOREIGN KEY (tenant_id, opportunity_id) REFERENCES career.opportunities(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunity_sources_source FOREIGN KEY (job_source_id) REFERENCES reference.job_sources(id) ON DELETE RESTRICT
);
```

### career.pipelines — phase 4

Tenant-configurable application workflow. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.pipelines (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    name varchar(150) NOT NULL,
    description text,
    is_default boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_pipelines PRIMARY KEY (id),
    CONSTRAINT uq_pipelines_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_pipelines_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT
);
```

### career.pipeline_stages — phase 4

Configurable stages, not hardcoded database stage enums. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.pipeline_stages (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    pipeline_id uuid NOT NULL,
    name varchar(150) NOT NULL,
    code varchar(100) NOT NULL,
    description text,
    sort_order integer NOT NULL,
    display_color varchar(32),
    stage_classification varchar(100) NOT NULL,
    is_terminal boolean NOT NULL DEFAULT false,
    outcome_classification varchar(100),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_pipeline_stages PRIMARY KEY (id),
    CONSTRAINT uq_pipeline_stages_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_pipeline_stages_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_pipeline_stages_pipeline FOREIGN KEY (tenant_id, pipeline_id) REFERENCES career.pipelines(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT uq_pipeline_stages_tenant_pipeline_id UNIQUE (tenant_id, pipeline_id, id),
    CONSTRAINT uq_pipeline_stages_tenant_pipeline_code UNIQUE (tenant_id, pipeline_id, code)
);
```

### career.applications — phase 4

Actual pursuit of an opportunity; proposed repeat-attempt numbering. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.applications (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    opportunity_id uuid NOT NULL,
    pipeline_id uuid NOT NULL,
    pipeline_stage_id uuid NOT NULL,
    attempt_number integer NOT NULL DEFAULT 1,
    applied_at timestamptz NOT NULL,
    expected_salary numeric(19,4),
    currency_code char(3),
    priority smallint,
    application_method varchar(100),
    closed_at timestamptz,
    lock_version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_applications PRIMARY KEY (id),
    CONSTRAINT uq_applications_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_applications_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_applications_opportunity FOREIGN KEY (tenant_id, opportunity_id) REFERENCES career.opportunities(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_applications_pipeline FOREIGN KEY (tenant_id, pipeline_id) REFERENCES career.pipelines(tenant_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_applications_stage FOREIGN KEY (tenant_id, pipeline_id, pipeline_stage_id) REFERENCES career.pipeline_stages(tenant_id, pipeline_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_applications_currency FOREIGN KEY (currency_code) REFERENCES reference.currencies(code) ON DELETE RESTRICT,
    CONSTRAINT uq_applications_tenant_pipeline UNIQUE (tenant_id, id, pipeline_id),
    CONSTRAINT uq_applications_tenant_attempt UNIQUE (tenant_id, opportunity_id, attempt_number),
    CONSTRAINT chk_applications_attempt CHECK (attempt_number > 0),
    CONSTRAINT chk_applications_salary CHECK (expected_salary IS NULL OR (expected_salary >= 0 AND currency_code IS NOT NULL)),
    CONSTRAINT chk_applications_closed CHECK (closed_at IS NULL OR closed_at >= applied_at)
);
```

### career.opportunity_contacts — phase 4

Explicit many-to-many professional relationship association. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.opportunity_contacts (
    tenant_id uuid NOT NULL,
    opportunity_id uuid NOT NULL,
    contact_id uuid NOT NULL,
    CONSTRAINT pk_opportunity_contacts PRIMARY KEY (tenant_id, opportunity_id, contact_id),
    CONSTRAINT fk_opportunity_contacts_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_opportunity_contacts_parent FOREIGN KEY (tenant_id, opportunity_id) REFERENCES career.opportunities(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_opportunity_contacts_contact FOREIGN KEY (tenant_id, contact_id) REFERENCES crm.contacts(tenant_id, id) ON DELETE RESTRICT
);
```

### career.application_contacts — phase 4

Explicit many-to-many professional relationship association. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.application_contacts (
    tenant_id uuid NOT NULL,
    application_id uuid NOT NULL,
    contact_id uuid NOT NULL,
    CONSTRAINT pk_application_contacts PRIMARY KEY (tenant_id, application_id, contact_id),
    CONSTRAINT fk_application_contacts_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_application_contacts_parent FOREIGN KEY (tenant_id, application_id) REFERENCES career.applications(tenant_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_application_contacts_contact FOREIGN KEY (tenant_id, contact_id) REFERENCES crm.contacts(tenant_id, id) ON DELETE RESTRICT
);
```

### career.application_stage_history — phase 4

Append-only initial and subsequent transitions committed with application. Ownership/access class: **tenant**.

```sql
CREATE TABLE career.application_stage_history (
    id uuid NOT NULL DEFAULT uuidv7(),
    tenant_id uuid NOT NULL,
    application_id uuid NOT NULL,
    pipeline_id uuid NOT NULL,
    previous_stage_id uuid,
    new_stage_id uuid NOT NULL,
    initiated_by uuid,
    source varchar(100) NOT NULL,
    transition_reason text,
    transitioned_at timestamptz NOT NULL DEFAULT now(),
    application_version integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_application_stage_history PRIMARY KEY (id),
    CONSTRAINT uq_application_stage_history_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT fk_application_stage_history_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_application_stage_history_application FOREIGN KEY (tenant_id, application_id, pipeline_id) REFERENCES career.applications(tenant_id, id, pipeline_id) ON DELETE RESTRICT,
    CONSTRAINT fk_application_stage_history_previous_stage FOREIGN KEY (tenant_id, pipeline_id, previous_stage_id) REFERENCES career.pipeline_stages(tenant_id, pipeline_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_application_stage_history_new_stage FOREIGN KEY (tenant_id, pipeline_id, new_stage_id) REFERENCES career.pipeline_stages(tenant_id, pipeline_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_application_stage_history_actor FOREIGN KEY (initiated_by) REFERENCES platform.users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_application_stage_history_tenant_version UNIQUE (tenant_id, application_id, application_version)
);
```

## Index plan

PK and UNIQUE constraints already create supporting unique indexes; do not duplicate them. Referencing FK columns require a separate query/delete-cost review. Tenant-leading indexes support scoped lists and joins; global identity FKs may need non-tenant-leading indexes for controlled merge maintenance. The explicit indexes below establish the initial query plan, to be measured against real workload rather than treated as performance proof.

```sql
CREATE INDEX idx_tenant_members_lookup_1 ON platform.tenant_members (user_id, tenant_id);
CREATE INDEX idx_companies_lookup_1 ON directory.companies (lower(legal_name));
CREATE INDEX idx_companies_lookup_2 ON directory.companies (parent_company_id);
CREATE INDEX idx_companies_lookup_3 ON directory.companies (industry_id);
CREATE INDEX idx_company_branches_lookup_1 ON directory.company_branches (company_id);
CREATE INDEX idx_company_branches_lookup_2 ON directory.company_branches (country_id, region_id, city_id);
CREATE INDEX idx_company_domains_lookup_1 ON directory.company_domains (company_id);
CREATE INDEX idx_company_domains_lookup_2 ON directory.company_domains (lower(domain));
CREATE INDEX idx_company_aliases_lookup_1 ON directory.company_aliases (company_id);
CREATE INDEX idx_company_aliases_lookup_2 ON directory.company_aliases (lower(alias));
CREATE INDEX idx_company_relationships_lookup_1 ON directory.company_relationships (company_id, related_company_id);
CREATE INDEX idx_tenant_companies_lookup_1 ON crm.tenant_companies (tenant_id, is_archived, updated_at);
CREATE INDEX idx_tenant_companies_lookup_2 ON crm.tenant_companies (company_id, preferred_branch_id);
CREATE INDEX idx_company_submissions_lookup_1 ON governance.company_submissions (tenant_id, status, created_at);
CREATE INDEX idx_company_change_requests_lookup_1 ON governance.company_change_requests (tenant_id, status, created_at);
CREATE INDEX idx_company_data_sources_lookup_1 ON governance.company_data_sources (company_id, retrieved_at);
CREATE INDEX idx_company_verifications_lookup_1 ON governance.company_verifications (company_id, verified_at);
CREATE INDEX idx_company_merge_history_lookup_1 ON governance.company_merge_history (target_company_id);
CREATE INDEX idx_audit_logs_lookup_1 ON governance.audit_logs (tenant_id, created_at);
CREATE INDEX idx_security_events_lookup_1 ON governance.security_events (tenant_id, created_at);
CREATE INDEX idx_data_export_requests_lookup_1 ON governance.data_export_requests (tenant_id, status, created_at);
CREATE INDEX idx_data_deletion_requests_lookup_1 ON governance.data_deletion_requests (tenant_id, status, created_at);
CREATE INDEX idx_people_lookup_1 ON crm.people (tenant_id, display_name);
CREATE INDEX idx_person_emails_lookup_1 ON crm.person_emails (tenant_id, person_id);
CREATE INDEX idx_person_phones_lookup_1 ON crm.person_phones (tenant_id, person_id);
CREATE INDEX idx_person_profiles_lookup_1 ON crm.person_profiles (tenant_id, person_id);
CREATE INDEX idx_contacts_lookup_1 ON crm.contacts (tenant_id, next_followup_at);
CREATE INDEX idx_contact_role_assignments_lookup_1 ON crm.contact_role_assignments (tenant_id, contact_role_id);
CREATE INDEX idx_person_company_affiliations_lookup_1 ON crm.person_company_affiliations (tenant_id, person_id);
CREATE INDEX idx_person_company_affiliations_lookup_2 ON crm.person_company_affiliations (tenant_id, tenant_company_id);
CREATE INDEX idx_person_company_affiliations_lookup_3 ON crm.person_company_affiliations (company_branch_id);
CREATE INDEX idx_opportunities_lookup_1 ON career.opportunities (tenant_id, tenant_company_id);
CREATE INDEX idx_opportunities_lookup_2 ON career.opportunities (tenant_id, opportunity_status, created_at);
CREATE INDEX idx_opportunities_lookup_3 ON career.opportunities (company_branch_id);
CREATE INDEX idx_opportunity_sources_lookup_1 ON career.opportunity_sources (tenant_id, opportunity_id);
CREATE INDEX idx_pipelines_lookup_1 ON career.pipelines (tenant_id, is_active);
CREATE INDEX idx_pipeline_stages_lookup_1 ON career.pipeline_stages (tenant_id, pipeline_id, sort_order);
CREATE INDEX idx_applications_lookup_1 ON career.applications (tenant_id, pipeline_id, pipeline_stage_id);
CREATE INDEX idx_applications_lookup_2 ON career.applications (tenant_id, opportunity_id);
CREATE INDEX idx_applications_lookup_3 ON career.applications (tenant_id, applied_at);
CREATE INDEX idx_opportunity_contacts_lookup_1 ON career.opportunity_contacts (tenant_id, contact_id);
CREATE INDEX idx_application_contacts_lookup_1 ON career.application_contacts (tenant_id, contact_id);
CREATE INDEX idx_application_stage_history_lookup_1 ON career.application_stage_history (tenant_id, application_id, transitioned_at);
CREATE UNIQUE INDEX uq_person_emails_primary ON crm.person_emails(tenant_id, person_id) WHERE is_primary;
CREATE UNIQUE INDEX uq_person_phones_primary ON crm.person_phones(tenant_id, person_id) WHERE is_primary;
CREATE UNIQUE INDEX uq_pipelines_default ON career.pipelines(tenant_id) WHERE is_default AND is_active;
CREATE INDEX idx_contacts_tenant_followup ON crm.contacts(tenant_id, next_followup_at) WHERE is_archived = false;
```

Do not enforce global uniqueness on domains, aliases or people. Email addresses may legitimately appear on different private people; deduplication is tenant-local advice. The partial primary-channel indexes prevent two primaries per person but do not require one. Rank ranges for priority, interest and personal_rating await product confirmation; no invented score scale is enforced. Only contact relationship_score has the source-defined 0–100 check.

## Timestamp and branch integrity functions

These definitions are proposed migration content, not executed code. Branch ownership cannot be enforced with a cross-table CHECK. tenant_companies uses the source-required composite (company_id, preferred_branch_id) FK. Opportunities and affiliations retain stable tenant_company references while a guarded database trigger checks the selected branch against the account's resolved company. This avoids a second independently mutable company_id on those child rows.

```sql
CREATE FUNCTION platform.set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE FUNCTION crm.check_account_branch() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog AS $$
DECLARE resolved_company uuid; branch_company uuid;
BEGIN
    IF NEW.tenant_id IS DISTINCT FROM platform.current_tenant_id() THEN
        RAISE EXCEPTION 'Invalid tenant context';
    END IF;
    SELECT tc.company_id INTO resolved_company
      FROM crm.tenant_companies tc
     WHERE tc.tenant_id = NEW.tenant_id AND tc.id = NEW.tenant_company_id
     FOR SHARE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Invalid company relationship'; END IF;
    IF NEW.company_branch_id IS NOT NULL THEN
        IF resolved_company IS NULL THEN
            RAISE EXCEPTION 'Provisional company cannot select directory branch';
        END IF;
        SELECT b.company_id INTO branch_company
          FROM directory.company_branches b
         WHERE b.id = NEW.company_branch_id;
        IF NOT FOUND OR branch_company IS DISTINCT FROM resolved_company THEN
            RAISE EXCEPTION 'Branch does not belong to company';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE FUNCTION crm.guard_company_identity_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog AS $$
BEGIN
    IF NEW.tenant_id IS DISTINCT FROM platform.current_tenant_id() THEN
        RAISE EXCEPTION 'Invalid tenant context';
    END IF;
    IF OLD.tenant_id IS DISTINCT FROM NEW.tenant_id THEN
        RAISE EXCEPTION 'Tenant reassignment forbidden';
    END IF;
    IF OLD.company_id IS DISTINCT FROM NEW.company_id THEN
        IF EXISTS (
            SELECT 1 FROM career.opportunities o
            JOIN directory.company_branches b ON b.id = o.company_branch_id
            WHERE o.tenant_id = OLD.tenant_id AND o.tenant_company_id = OLD.id
              AND b.company_id IS DISTINCT FROM NEW.company_id
        ) OR EXISTS (
            SELECT 1 FROM crm.person_company_affiliations a
            JOIN directory.company_branches b ON b.id = a.company_branch_id
            WHERE a.tenant_id = OLD.tenant_id AND a.tenant_company_id = OLD.id
              AND b.company_id IS DISTINCT FROM NEW.company_id
        ) THEN RAISE EXCEPTION 'Resolve existing branch relationships first'; END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_opportunities_branch BEFORE INSERT OR UPDATE ON career.opportunities
FOR EACH ROW EXECUTE FUNCTION crm.check_account_branch();
CREATE TRIGGER trg_person_company_affiliations_branch BEFORE INSERT OR UPDATE ON crm.person_company_affiliations
FOR EACH ROW EXECUTE FUNCTION crm.check_account_branch();
CREATE TRIGGER trg_tenant_companies_identity BEFORE UPDATE ON crm.tenant_companies
FOR EACH ROW EXECUTE FUNCTION crm.guard_company_identity_change();
```

The account row lock serializes branch selection with account resolution. These two trigger functions are narrowly scoped SECURITY DEFINER integrity routines owned by a dedicated NOLOGIN seekers_integrity role, **not** by a superuser/table owner/BYPASSRLS role. A caller cannot SET ROLE into it. The role receives SELECT on tenant_companies/opportunities/affiliations, UPDATE(id) on tenant_companies solely to permit FOR SHARE, and SELECT on branch identities independent of publication status. Tenant-table policies for that role still require current tenant context. The routines explicitly reject missing/mismatched tenant context, fix search_path, use fully qualified names and no dynamic SQL, and cannot be called as ordinary API operations. Revoke PUBLIC execution; only reviewed triggers invoke them. A branch row lock is unnecessary because directory branch company identity is immutable. This limited definer path ensures retired or unpublished branches cannot disappear from integrity checks; subscriber-visible publication filtering must never decide relational validity. Shared branch company_id is immutable after publication: revoke column mutation from reviewer services and reject reassignment in a directory trigger; a moved location is a new branch. Review role grants carefully: ordinary tenant queries see approved directory branches, while moderation commands cannot silently invalidate references. At implementation, exercise concurrent branch/account edits under the selected isolation level and ensure errors map to stable non-leaking API responses. The following immutability trigger also protects branch ownership directly in PostgreSQL.

```sql
CREATE FUNCTION directory.guard_branch_company() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.company_id IS DISTINCT FROM NEW.company_id THEN
        RAISE EXCEPTION 'Branch organization identity is immutable';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_company_branches_identity BEFORE UPDATE ON directory.company_branches
FOR EACH ROW EXECUTE FUNCTION directory.guard_branch_company();
```

```sql
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON platform.users
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_user_profiles_updated_at BEFORE UPDATE ON platform.user_profiles
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_tenants_updated_at BEFORE UPDATE ON platform.tenants
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_tenant_members_updated_at BEFORE UPDATE ON platform.tenant_members
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_user_preferences_updated_at BEFORE UPDATE ON platform.user_preferences
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_platform_settings_updated_at BEFORE UPDATE ON platform.platform_settings
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_countries_updated_at BEFORE UPDATE ON reference.countries
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_regions_updated_at BEFORE UPDATE ON reference.regions
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_cities_updated_at BEFORE UPDATE ON reference.cities
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_currencies_updated_at BEFORE UPDATE ON reference.currencies
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_industries_updated_at BEFORE UPDATE ON reference.industries
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_job_titles_updated_at BEFORE UPDATE ON reference.job_titles
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_job_sources_updated_at BEFORE UPDATE ON reference.job_sources
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_employment_types_updated_at BEFORE UPDATE ON reference.employment_types
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_work_arrangements_updated_at BEFORE UPDATE ON reference.work_arrangements
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_companies_updated_at BEFORE UPDATE ON directory.companies
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_company_branches_updated_at BEFORE UPDATE ON directory.company_branches
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_company_domains_updated_at BEFORE UPDATE ON directory.company_domains
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_company_aliases_updated_at BEFORE UPDATE ON directory.company_aliases
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_company_relationships_updated_at BEFORE UPDATE ON directory.company_relationships
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_tenant_companies_updated_at BEFORE UPDATE ON crm.tenant_companies
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_company_submissions_updated_at BEFORE UPDATE ON governance.company_submissions
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_company_change_requests_updated_at BEFORE UPDATE ON governance.company_change_requests
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_data_export_requests_updated_at BEFORE UPDATE ON governance.data_export_requests
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_data_deletion_requests_updated_at BEFORE UPDATE ON governance.data_deletion_requests
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_people_updated_at BEFORE UPDATE ON crm.people
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_person_emails_updated_at BEFORE UPDATE ON crm.person_emails
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_person_phones_updated_at BEFORE UPDATE ON crm.person_phones
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_person_profiles_updated_at BEFORE UPDATE ON crm.person_profiles
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_contact_types_updated_at BEFORE UPDATE ON crm.contact_types
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_contact_roles_updated_at BEFORE UPDATE ON crm.contact_roles
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_contacts_updated_at BEFORE UPDATE ON crm.contacts
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_person_company_affiliations_updated_at BEFORE UPDATE ON crm.person_company_affiliations
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_opportunities_updated_at BEFORE UPDATE ON career.opportunities
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_opportunity_sources_updated_at BEFORE UPDATE ON career.opportunity_sources
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_pipelines_updated_at BEFORE UPDATE ON career.pipelines
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_pipeline_stages_updated_at BEFORE UPDATE ON career.pipeline_stages
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_applications_updated_at BEFORE UPDATE ON career.applications
FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
```

## Integrity role migration contract

Apply SQL by the dependency sequence above, not by the editorial order of this document. In particular, create platform.current_tenant_id() and roles before any policies or grants that reference them; create all tables before trigger functions that query them.

The migration owner creates the NOLOGIN role without granting it to application/reviewer roles, assigns only these function owners and minimal privileges, and retains function DDL authority. Any schema CREATE privilege needed to transfer function ownership is granted only during the controlled migration and revoked immediately afterward; runtime roles cannot create or replace these functions. This design is security-sensitive and requires independent review and real-role tests before implementation.

```sql
GRANT USAGE ON SCHEMA platform, crm, career, directory TO seekers_integrity;
GRANT EXECUTE ON FUNCTION platform.current_tenant_id() TO seekers_integrity;
GRANT SELECT ON crm.tenant_companies, crm.person_company_affiliations,
    career.opportunities, directory.company_branches TO seekers_integrity;
GRANT UPDATE (id) ON crm.tenant_companies TO seekers_integrity;
ALTER FUNCTION crm.check_account_branch() OWNER TO seekers_integrity;
ALTER FUNCTION crm.guard_company_identity_change() OWNER TO seekers_integrity;
REVOKE ALL ON FUNCTION crm.check_account_branch() FROM PUBLIC;
REVOKE ALL ON FUNCTION crm.guard_company_identity_change() FROM PUBLIC;
CREATE POLICY rls_tenant_companies_integrity ON crm.tenant_companies
FOR SELECT TO seekers_integrity USING (tenant_id = platform.current_tenant_id());
CREATE POLICY rls_tenant_companies_integrity_lock ON crm.tenant_companies
FOR UPDATE TO seekers_integrity USING (tenant_id = platform.current_tenant_id()) WITH CHECK (false);
CREATE POLICY rls_person_company_affiliations_integrity ON crm.person_company_affiliations
FOR SELECT TO seekers_integrity USING (tenant_id = platform.current_tenant_id());
CREATE POLICY rls_opportunities_integrity ON career.opportunities
FOR SELECT TO seekers_integrity USING (tenant_id = platform.current_tenant_id());
```

The UPDATE privilege permits the required locking SELECT but no function issues an UPDATE under that identity; the UPDATE policy permits only same-tenant lock visibility and has WITH CHECK(false), rejecting any row modification through this identity. Confirm selected PostgreSQL locking/policy behavior in the implementation tests. Role privileges/function execution and publication visibility must be exercised together, rather than mocking the branch validator.

## Provisional resolution and duplicate handling

Proposed design: crm.tenant_companies.company_id is nullable while resolution_status='provisional', provisional_name is required and preferred_branch_id is null. Private people, affiliations and opportunities can reference this stable tenant account immediately. A restricted company_submissions row snapshots only public details approved for review. Publishing an approved directory identity does not publish CRM content.

An authorized tenant resolution transaction locks the private account, verifies the approved directory identity, checks (tenant_id,company_id) uniqueness and sets company_id and resolution_status='resolved' without changing id. Submissions record the approved identity. If another account already references that company in this tenant, return a resolution conflict and request a tenant-owned consolidation decision. A controlled transaction reassigns each private child and its associations, resolves duplicate joins, preserves audit provenance, archives the superseded private account and updates submission links. Never merge tenants' private rows. Directory global merges preserve stable aliases/history and invoke tenant-scoped reconciliation jobs; no unscoped cross-tenant runtime update is permitted. Branch selections must be cleared/remapped with explicit integrity checks; old directory identities remain restricted/retired until dependent private references are safely resolved.

## Pipeline consistency and atomic history

History includes (tenant_id,application_id,pipeline_id) to the application candidate key, so another same-tenant pipeline cannot be attached to its history. Application stage FK includes (tenant_id,pipeline_id,pipeline_stage_id), preventing wrong-pipeline and cross-tenant stages. Every accepted transition locks/version-checks the application and writes history in the same transaction. Only the transition service may update stage fields; repository API and column grants should prevent ordinary generic PATCH writes. No independently mutable application status duplicates the stage. Stage rows referenced by history are deactivated, never deleted. MVP prohibits changing an existing application's pipeline: migrating a pipeline requires a separately specified mapping/history workflow. Initial application creation records a history row with previous_stage_id null and version 1. Subsequent history versions match the incremented lock_version, giving a unique transition per version. Actor membership, source authorization, terminal classification and closed_at consistency are service/domain rules tested with the transaction; an FK alone does not prove a transition was authorized.

## RLS policies and grants

The following is a complete ownership policy expansion for the MVP tenant table inventory. It provides ownership filtering, not per-action authorization. The backend validates authenticated membership before setting transaction-local app.tenant_id and app.user_id using parameterized set_config calls. Missing context returns null and matches no rows; malformed UUID fails the transaction. Neither browser input nor a custom GUC establishes authority by itself. The non-owner runtime role has no BYPASSRLS/superuser/DDL/TRUNCATE powers and cannot execute arbitrary subscriber SQL.

```sql
CREATE FUNCTION platform.current_tenant_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
    SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid;
$$;
CREATE FUNCTION platform.current_user_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
    SELECT NULLIF(current_setting('app.user_id', true), '')::uuid;
$$;
ALTER TABLE platform.tenant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.tenant_members FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_tenant_members_tenant_isolation ON platform.tenant_members FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.tenant_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.tenant_companies FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_tenant_companies_tenant_isolation ON crm.tenant_companies FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE governance.company_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.company_submissions FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_submissions_tenant_isolation ON governance.company_submissions FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE governance.company_change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.company_change_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_change_requests_tenant_isolation ON governance.company_change_requests FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE governance.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.audit_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_audit_logs_tenant_isolation ON governance.audit_logs FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE governance.security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.security_events FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_security_events_tenant_isolation ON governance.security_events FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE governance.data_export_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.data_export_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_data_export_requests_tenant_isolation ON governance.data_export_requests FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE governance.data_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.data_deletion_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_data_deletion_requests_tenant_isolation ON governance.data_deletion_requests FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.people FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_people_tenant_isolation ON crm.people FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.person_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.person_emails FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_person_emails_tenant_isolation ON crm.person_emails FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.person_phones ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.person_phones FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_person_phones_tenant_isolation ON crm.person_phones FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.person_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.person_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_person_profiles_tenant_isolation ON crm.person_profiles FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.contact_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.contact_types FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_contact_types_tenant_isolation ON crm.contact_types FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.contact_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.contact_roles FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_contact_roles_tenant_isolation ON crm.contact_roles FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.contacts FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_contacts_tenant_isolation ON crm.contacts FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.contact_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.contact_role_assignments FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_contact_role_assignments_tenant_isolation ON crm.contact_role_assignments FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE crm.person_company_affiliations ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm.person_company_affiliations FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_person_company_affiliations_tenant_isolation ON crm.person_company_affiliations FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.opportunities FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_opportunities_tenant_isolation ON career.opportunities FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.opportunity_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.opportunity_sources FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_opportunity_sources_tenant_isolation ON career.opportunity_sources FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.pipelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.pipelines FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_pipelines_tenant_isolation ON career.pipelines FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.pipeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.pipeline_stages FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_pipeline_stages_tenant_isolation ON career.pipeline_stages FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.applications FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_applications_tenant_isolation ON career.applications FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.opportunity_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.opportunity_contacts FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_opportunity_contacts_tenant_isolation ON career.opportunity_contacts FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.application_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.application_contacts FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_application_contacts_tenant_isolation ON career.application_contacts FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE career.application_stage_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE career.application_stage_history FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_application_stage_history_tenant_isolation ON career.application_stage_history FOR ALL TO seekers_app
USING (tenant_id = platform.current_tenant_id())
WITH CHECK (tenant_id = platform.current_tenant_id());
ALTER TABLE platform.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.tenants FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_tenants_own ON platform.tenants FOR ALL TO seekers_app
USING (id = platform.current_tenant_id()) WITH CHECK (id = platform.current_tenant_id());
ALTER TABLE platform.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.users FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_users_self ON platform.users FOR ALL TO seekers_app
USING (id = platform.current_user_id()) WITH CHECK (id = platform.current_user_id());
ALTER TABLE platform.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.user_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_user_profiles_self ON platform.user_profiles FOR ALL TO seekers_app
USING (user_id = platform.current_user_id()) WITH CHECK (user_id = platform.current_user_id());
ALTER TABLE platform.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.user_preferences FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_user_preferences_self ON platform.user_preferences FOR ALL TO seekers_app
USING (user_id = platform.current_user_id()) WITH CHECK (user_id = platform.current_user_id());
ALTER TABLE platform.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.platform_settings FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_platform_settings_governance ON platform.platform_settings FOR ALL TO seekers_governance
USING (true) WITH CHECK (true);
ALTER TABLE governance.company_data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.company_data_sources FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_data_sources_governance ON governance.company_data_sources FOR ALL TO seekers_governance
USING (true) WITH CHECK (true);
ALTER TABLE governance.company_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.company_verifications FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_verifications_governance ON governance.company_verifications FOR ALL TO seekers_governance
USING (true) WITH CHECK (true);
ALTER TABLE governance.company_merge_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE governance.company_merge_history FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_merge_history_governance ON governance.company_merge_history FOR ALL TO seekers_governance
USING (true) WITH CHECK (true);
```

### Proposed shared publication policy expansion

Choose RLS-filtered raw tables for this baseline, with service/API output allowlists; a view alternative must preserve the same semantics. Only approved active companies are subscriber-visible. Branches require their own verified status and a visible parent; domains/aliases require approved evidence flag and visible parent. Relationships require verification and two visible endpoints. No pending rows or private submission provenance are exposed. Reference catalogues are read-only for subscribers. Review of exact freshness/stale visibility remains outstanding; this baseline hides stale entries.

```sql
ALTER TABLE directory.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE directory.companies FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_companies_published ON directory.companies FOR SELECT TO seekers_app
USING (is_active AND verification_status = 'verified');
ALTER TABLE directory.company_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE directory.company_branches FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_branches_published ON directory.company_branches FOR SELECT TO seekers_app
USING (is_active AND verification_status = 'verified' AND EXISTS (
    SELECT 1 FROM directory.companies c WHERE c.id = company_id));
CREATE POLICY rls_company_branches_integrity ON directory.company_branches FOR SELECT TO seekers_integrity
USING (true);
ALTER TABLE directory.company_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE directory.company_domains FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_domains_published ON directory.company_domains FOR SELECT TO seekers_app
USING (is_verified AND EXISTS (SELECT 1 FROM directory.companies c WHERE c.id = company_id));
ALTER TABLE directory.company_aliases ENABLE ROW LEVEL SECURITY;
ALTER TABLE directory.company_aliases FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_aliases_published ON directory.company_aliases FOR SELECT TO seekers_app
USING (is_verified AND EXISTS (SELECT 1 FROM directory.companies c WHERE c.id = company_id));
ALTER TABLE directory.company_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE directory.company_relationships FORCE ROW LEVEL SECURITY;
CREATE POLICY rls_company_relationships_published ON directory.company_relationships FOR SELECT TO seekers_app
USING (verified_at IS NOT NULL AND EXISTS (
    SELECT 1 FROM directory.companies c WHERE c.id = company_id) AND EXISTS (
    SELECT 1 FROM directory.companies c WHERE c.id = related_company_id));
```

Directory reviewer policies apply only to directory tables; the role receives no CRM grants. For each directory table grant the controlled reviewer role required SELECT/INSERT/UPDATE, pair it with an explicitly named FOR ALL policy USING(true) WITH CHECK(true), and revoke DELETE. Those broad directory-only powers remain gated by reviewed moderation commands/audit and do not bypass integrity triggers or allow tenant reads. Raw organization fields are public-only by invariant; governance evidence stays separately restricted. Verify function and role inheritance so this role cannot call privileged tenant helpers or adopt their identity.

Bootstrap identity/membership reads occur through a narrow authenticated lookup service before tenant context is set. It can retrieve only memberships for the authenticated subject and provision a personal tenant atomically; it is not a generic unscoped endpoint. Its restricted database role/policy must be finalized with authentication provider selection and reviewed for recursive policy behavior. This is an outstanding security integration gate, not permission to use a table owner for onboarding.

Directory and reference data are shared but not publicly writable. seekers_app receives SELECT on the RLS-filtered directory tables defined above, with approved API column allowlists. Pending rows remain invisible through those grants. No subscriber INSERT/UPDATE/DELETE is granted on directory/reference. A future view-based alternative must review security-invoker behavior explicitly. seekers_directory_reviewer uses controlled commands and a scoped evidence role; it receives no tenant-private CRM grants. An authorized submission moderation command may read only the submission's deliberately exported public snapshot, not the submitting tenant's CRM rows. Detailed per-field publication/moderation policy is an approval gate before directory release.

**Grant matrix:** seekers_app may SELECT tenant business tables; INSERT/UPDATE only through allowed business commands; DELETE is withheld until purge workflows are approved. Stage history/audit/security tables grant SELECT/INSERT only, no UPDATE/DELETE; users do not directly insert trusted security events through generic endpoints. Membership/tenant/identity/settings writes require narrow platform services, not broad application grants. The restricted governance role accesses only platform evidence/merge tables. Privacy operators require explicit time-bounded tenant-scoped service authorization; they do not inherit blanket CRM access. Grant USAGE only on needed schemas and EXECUTE only on reviewed functions. Revoke PUBLIC function execution where appropriate. Per-operation column grants and provider bootstrap policies must be emitted and tested in the implementation migration; the ownership-policy template is not a claim of a deployable authorization system.

## Deferred target inventory and ownership

The inventory below includes every target entity from source section 6; target tables not defined above remain **deferred**, never empty implementation promises. Their final columns, constraints and migrations require their phase specification. Proposed added contact_role_assignments implements the required multi-role contact relation. Additional explicit relationship tables may be proposed instead of unsafe polymorphic pointers.

| Entity | Release phase | Ownership/access | Physical design |
| --- | --- | --- | --- |
| `platform.users` | 1 | identity | Defined above |
| `platform.user_profiles` | 1 | identity | Defined above |
| `platform.tenants` | 1 | tenant_root | Defined above |
| `platform.tenant_members` | 1 | tenant | Defined above |
| `platform.user_preferences` | 1 | identity | Defined above |
| `platform.platform_settings` | 1 | restricted | Defined above |
| `billing.subscription_plans` | 9 | restricted | Deferred phase design required |
| `billing.subscriptions` | 9 | restricted | Deferred phase design required |
| `billing.features` | 9 | restricted | Deferred phase design required |
| `billing.plan_features` | 9 | restricted | Deferred phase design required |
| `billing.feature_entitlements` | 9 | restricted | Deferred phase design required |
| `billing.invoices` | 9 | restricted | Deferred phase design required |
| `billing.payments` | 9 | restricted | Deferred phase design required |
| `billing.usage_records` | 9 | restricted | Deferred phase design required |
| `directory.companies` | 2 | directory | Defined above |
| `directory.company_branches` | 2 | directory | Defined above |
| `directory.company_domains` | 2 | directory | Defined above |
| `directory.company_aliases` | 2 | directory | Defined above |
| `directory.company_relationships` | 2 | directory | Defined above |
| `reference.industries` | 1 | shared | Defined above |
| `reference.countries` | 1 | shared | Defined above |
| `reference.regions` | 1 | shared | Defined above |
| `reference.cities` | 1 | shared | Defined above |
| `reference.currencies` | 1 | shared | Defined above |
| `reference.job_titles` | 1 | shared | Defined above |
| `reference.job_sources` | 1 | shared | Defined above |
| `reference.employment_types` | 1 | shared | Defined above |
| `reference.work_arrangements` | 1 | shared | Defined above |
| `crm.tenant_companies` | 2 | tenant | Defined above |
| `crm.people` | 3 | tenant | Defined above |
| `crm.person_emails` | 3 | tenant | Defined above |
| `crm.person_phones` | 3 | tenant | Defined above |
| `crm.person_profiles` | 3 | tenant | Defined above |
| `crm.person_company_affiliations` | 3 | tenant | Defined above |
| `crm.contacts` | 3 | tenant | Defined above |
| `crm.contact_types` | 3 | tenant | Defined above |
| `crm.contact_roles` | 3 | tenant | Defined above |
| `crm.tags` | 5 | tenant | Deferred phase design required |
| `crm.custom_field_definitions` | 5 | tenant | Deferred phase design required |
| `crm.custom_field_values` | 5 | tenant | Deferred phase design required |
| `career.opportunities` | 4 | tenant | Defined above |
| `career.opportunity_sources` | 4 | tenant | Defined above |
| `career.opportunity_contacts` | 4 | tenant | Defined above |
| `career.applications` | 4 | tenant | Defined above |
| `career.application_contacts` | 4 | tenant | Defined above |
| `career.pipelines` | 4 | tenant | Defined above |
| `career.pipeline_stages` | 4 | tenant | Defined above |
| `career.application_stage_history` | 4 | tenant | Defined above |
| `career.interviews` | 5 | tenant | Deferred phase design required |
| `career.interview_participants` | 5 | tenant | Deferred phase design required |
| `career.assessments` | 5 | tenant | Deferred phase design required |
| `career.offers` | 5 | tenant | Deferred phase design required |
| `engagement.activities` | 5 | tenant | Deferred phase design required |
| `engagement.activity_types` | 5 | tenant | Deferred phase design required |
| `engagement.activity_people` | 5 | tenant | Deferred phase design required |
| `engagement.activity_companies` | 5 | tenant | Deferred phase design required |
| `engagement.activity_contacts` | 5 | tenant | Deferred phase design required |
| `engagement.activity_opportunities` | 5 | tenant | Deferred phase design required |
| `engagement.activity_applications` | 5 | tenant | Deferred phase design required |
| `engagement.communication_threads` | 5 | tenant | Deferred phase design required |
| `engagement.communication_messages` | 5 | tenant | Deferred phase design required |
| `engagement.communication_participants` | 5 | tenant | Deferred phase design required |
| `engagement.documents` | 5 | tenant | Deferred phase design required |
| `engagement.document_versions` | 5 | tenant | Deferred phase design required |
| `engagement.application_documents` | 5 | tenant | Deferred phase design required |
| `engagement.notes` | 5 | tenant | Deferred phase design required |
| `engagement.tasks` | 5 | tenant | Deferred phase design required |
| `engagement.reminders` | 5 | tenant | Deferred phase design required |
| `integration.integration_providers` | 6 | restricted catalogue; connections and runs remain tenant-private | Deferred phase design required |
| `integration.integration_connections` | 6 | tenant | Deferred phase design required |
| `integration.integration_credentials` | 6 | tenant | Deferred phase design required |
| `integration.synchronization_jobs` | 6 | tenant | Deferred phase design required |
| `integration.synchronization_logs` | 6 | tenant | Deferred phase design required |
| `integration.webhook_events` | 6 | tenant | Deferred phase design required |
| `intelligence.ai_providers` | 7 | restricted catalogue; connections and runs remain tenant-private | Deferred phase design required |
| `intelligence.ai_models` | 7 | restricted catalogue; connections and runs remain tenant-private | Deferred phase design required |
| `intelligence.ai_conversations` | 7 | tenant | Deferred phase design required |
| `intelligence.ai_messages` | 7 | tenant | Deferred phase design required |
| `intelligence.ai_insights` | 7 | tenant | Deferred phase design required |
| `intelligence.ai_evaluations` | 7 | tenant | Deferred phase design required |
| `intelligence.ai_runs` | 7 | tenant | Deferred phase design required |
| `intelligence.ai_usage_records` | 7 | tenant | Deferred phase design required |
| `intelligence.embeddings` | 7 | tenant | Deferred phase design required |
| `intelligence.automation_rules` | 8 | tenant | Deferred phase design required |
| `intelligence.automation_triggers` | 8 | tenant | Deferred phase design required |
| `intelligence.automation_conditions` | 8 | tenant | Deferred phase design required |
| `intelligence.automation_actions` | 8 | tenant | Deferred phase design required |
| `intelligence.automation_runs` | 8 | tenant | Deferred phase design required |
| `intelligence.action_approvals` | 8 | tenant | Deferred phase design required |
| `governance.audit_logs` | 1 | tenant | Defined above |
| `governance.company_submissions` | 2 | tenant | Defined above |
| `governance.company_change_requests` | 2 | tenant | Defined above |
| `governance.company_verifications` | 2 | restricted | Defined above |
| `governance.company_data_sources` | 2 | restricted | Defined above |
| `governance.company_merge_history` | 2 | restricted | Defined above |
| `governance.security_events` | 1 | tenant | Defined above |
| `governance.data_export_requests` | 1 | tenant | Defined above |
| `governance.data_deletion_requests` | 1 | tenant | Defined above |
| `crm.contact_role_assignments` | 3 | tenant | Defined above |

## Acceptance and outstanding decisions

- Apply dependency-ordered DDL to an isolated PostgreSQL 18 instance only after approval; verify no missing referenced tables or candidate keys, names within 63-byte identifier limit and selected ORM fidelity.
- Inspect system catalogs for every PK/FK, tenant unique key, policy, grant, trigger and expected index. Integration tests exercise constraint rejection independently from application filtering.
- Test contact-to-person and application-to-opportunity cross-tenant inserts; optional nullable targets; duplicate resolved companies; branch mismatch, concurrent account resolution and branch edits; wrong-pipeline stage; repeated-attempt numbering races; history atomicity; person primary-channel uniqueness.
- Verify real runtime role sees only its tenant, absent context fails closed, identity tables are self-only, reviewer cannot read CRM, and rollback/pool reuse does not leak context. Directory hidden rows remain hidden even via FK error surfaces.
- Restore an isolated backup, run upgrade migration and exercise rollback/forward fix before production readiness. No performance or security outcome is claimed here.

Outstanding: final MVP approval, PostgreSQL 18/ORM selection, auth bootstrap grants, exact moderation publication rules, classification scales, repeated application approval, retention periods, provider choices and audit export access. This specification is implementation-oriented but not approved executable migrations; these gates must be resolved before affected code is released.

## References

- [SDBES](04-database-naming-standards.md), [ERD](05-entity-relationship-model.md), [RLS](08-security-and-rls.md), [directory](09-global-company-directory.md), [testing](21-testing-and-quality.md).
- PostgreSQL primary documentation checked 2026-11-27: [UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html), [constraints and FK null behavior](https://www.postgresql.org/docs/18/ddl-constraints.html), [row security and bypass roles](https://www.postgresql.org/docs/18/ddl-rowsecurity.html). These sources support engine behavior, not approval of product proposals.
