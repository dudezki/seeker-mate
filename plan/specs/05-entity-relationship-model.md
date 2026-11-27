# Entity relationship model

## Purpose and scope

Describe conceptual and logical relationships independently of ORM syntax. The authoritative target inventory and physical column/constraint definitions are in [PostgreSQL schema design](06-postgresql-schema-design.md). Diagrams intentionally group the model; omission of a deferred entity from a diagram is not removal from scope. All private relationships include tenant ownership in their physical FK even where the diagram abbreviates the key.

## Conceptual model

```mermaid
erDiagram
  USER ||--o{ TENANT_MEMBER : has_membership
  TENANT ||--o{ TENANT_MEMBER : authorizes
  TENANT ||--o{ SUBSCRIPTION : has_commercial_history
  SUBSCRIPTION_PLAN ||--o{ SUBSCRIPTION : defines_entitlement_basis
  TENANT ||--o{ TENANT_COMPANY : owns_private_profile
  COMPANY o|--o{ TENANT_COMPANY : resolves_identity
  COMPANY ||--o{ COMPANY_BRANCH : has_public_branch
  TENANT ||--o{ PERSON : owns_private_identity
  PERSON ||--o| CONTACT : has_relationship
  PERSON ||--o{ AFFILIATION : has_history
  TENANT_COMPANY ||--o{ AFFILIATION : hosts_role
  TENANT_COMPANY ||--o{ OPPORTUNITY : contextualizes
  OPPORTUNITY ||--o{ APPLICATION : pursued_as
```

The optional company-to-tenant-company link represents the proposed provisional design: a private profile can exist before global resolution. It must be reconciled with the approved physical design, not treated as an automatic amendment of the source's proposed non-null company field. One approved global company may have many tenant profiles across tenants; uniqueness is per tenant/company for resolved records. Person-to-contact is one-to-zero-or-one within a tenant, never global.

## Logical CRM and career relationships

```mermaid
erDiagram
  PEOPLE ||--o{ PERSON_EMAILS : has
  PEOPLE ||--o{ PERSON_PHONES : has
  PEOPLE ||--o{ PERSON_PROFILES : has
  PEOPLE ||--o| CONTACTS : relationship
  PEOPLE ||--o{ PERSON_COMPANY_AFFILIATIONS : affiliated
  TENANT_COMPANIES ||--o{ PERSON_COMPANY_AFFILIATIONS : records
  CONTACTS ||--o{ OPPORTUNITY_CONTACTS : participates
  OPPORTUNITIES ||--o{ OPPORTUNITY_CONTACTS : involves
  CONTACTS ||--o{ APPLICATION_CONTACTS : participates
  APPLICATIONS ||--o{ APPLICATION_CONTACTS : involves
  OPPORTUNITIES ||--o{ OPPORTUNITY_SOURCES : sourced_from
  OPPORTUNITIES ||--o{ APPLICATIONS : has_attempts
  PIPELINES ||--o{ PIPELINE_STAGES : contains
  PIPELINES ||--o{ APPLICATIONS : selected_for
  PIPELINE_STAGES ||--o{ APPLICATIONS : current_stage
  APPLICATIONS ||--o{ APPLICATION_STAGE_HISTORY : has_history
  APPLICATIONS ||--o{ INTERVIEWS : has_rounds
  INTERVIEWS ||--o{ INTERVIEW_PARTICIPANTS : includes
  PEOPLE ||--o{ INTERVIEW_PARTICIPANTS : participates
  APPLICATIONS ||--o{ ASSESSMENTS : assessed_by
  APPLICATIONS ||--o{ OFFERS : receives
```

Multiple application attempts are an explicit unresolved product choice; the 1:N diagram preserves the target ability without authorizing duplicate applications automatically. Physical design must choose a stable attempt identity and duplicate-submission policy. A selected stage must belong to the selected pipeline and tenant. Current stage and transition history must agree atomically; do not add an independently mutable contradictory status.

Contact roles require a many-to-many relationship. The source lists contact_roles but not the assignment table: physical design must either define contact_roles as assignments with a separate role dictionary or add an explicitly proposed junction. Record the choice rather than reducing a contact to one role.

## Engagement and intelligence relationships

```mermaid
erDiagram
  ACTIVITIES ||--o{ ACTIVITY_PEOPLE : links
  PEOPLE ||--o{ ACTIVITY_PEOPLE : appears_in
  ACTIVITIES ||--o{ ACTIVITY_COMPANIES : links
  TENANT_COMPANIES ||--o{ ACTIVITY_COMPANIES : appears_in
  ACTIVITIES ||--o{ ACTIVITY_CONTACTS : links
  CONTACTS ||--o{ ACTIVITY_CONTACTS : appears_in
  ACTIVITIES ||--o{ ACTIVITY_OPPORTUNITIES : links
  OPPORTUNITIES ||--o{ ACTIVITY_OPPORTUNITIES : appears_in
  ACTIVITIES ||--o{ ACTIVITY_APPLICATIONS : links
  APPLICATIONS ||--o{ ACTIVITY_APPLICATIONS : appears_in
  COMMUNICATION_THREADS ||--o{ COMMUNICATION_MESSAGES : groups
  COMMUNICATION_MESSAGES ||--o{ COMMUNICATION_PARTICIPANTS : addresses
  DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
  APPLICATIONS ||--o{ APPLICATION_DOCUMENTS : attaches
  DOCUMENT_VERSIONS ||--o{ APPLICATION_DOCUMENTS : preserves_submitted_version
  AI_CONVERSATIONS ||--o{ AI_MESSAGES : contains
  AI_RUNS ||--o{ AI_USAGE_RECORDS : meters
  AUTOMATION_RULES ||--o{ AUTOMATION_RUNS : executes
  AUTOMATION_RUNS ||--o{ ACTION_APPROVALS : requests
```

Associating a submitted document version, rather than a mutable “latest document,” is a proposed refinement to preserve historical evidence. Finalize exact application_documents columns before implementation. Communication participant address snapshots remain private even where no person/contact has been created. Embeddings reference authorized tenant source/version metadata; retrieval must enforce tenant before similarity results are returned.

## Constraints and lifecycle guidance

Every tenant entity belongs to exactly one tenant. Every tenant-to-tenant edge is a composite FK or explicitly documented integrity mechanism that checks tenant equality. Pure associations can use composite keys. Branch selections need company equality, not just a valid branch UUID. Preserve historical affiliations even when people change jobs. Default deletion is RESTRICT for business history; approve subordinate junction cascades individually. Global company merges may alter identity resolution but must not combine private people, contacts or tenant relationships across subscribers.

## Acceptance and open decisions

Review diagrams against the physical inventory, not only visual plausibility. Verify cardinality tests for contact uniqueness, repeated attempts, multiple roles, source associations, historical document versions, stage membership and branch membership. Exercise missing/optional FKs and simultaneous changes. Confirm provisional representation, role assignments, repeat attempts and source-version relationships in the decision register. See [directory](09-global-company-directory.md), [people](10-people-and-contacts.md), [pipeline](12-pipeline-management.md), [documents](14-documents-and-interviews.md) and [AI](15-ai-intelligence-engine.md).
