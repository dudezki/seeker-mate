# Requirements and traceability

Authoritative supplied baseline: Master Project Specification v1.0, dated November 27, 2026. [Unmodified source](sources/master-project-specification-v1.0.md). This supplied source supersedes the earlier partial-context provisional package; it does not retroactively prove retrieval of the entire older conversation. This task remains documentation only.

## Status and approval rules

**Required/selected:** explicit requirements and selected decisions from source. **Proposed:** technologies, interface examples and design resolutions still needing review. **Outstanding:** user/provider/policy decisions not supplied. **Deferred:** required target capabilities intentionally scheduled after the proposed MVP, not removed from the product.

Vue 3, PostgreSQL, hybrid ownership, people/contact separation, opportunity/application separation, configurable pipelines, UUID/FK standards, composite tenant references and RLS remain foundational. PostgreSQL 18 native UUIDv7, domain schemas, modular monolith decision-register status and other stack choices retain the source's stated proposal status even where the source directs planning around them. Plan against the proposed standard, record the decision and request approval before material implementation.

The following maps every numbered source section to its elaborated specifications. Source sections contain the exact detailed requirements and examples; these links preserve their full wording rather than relying only on summaries.

| ID | Source requirement group | Owning specifications | Acceptance evidence |
| --- | --- | --- | --- |
| REQ-01 | Execution Instructions — master §1 | [00-project-overview](specs/00-project-overview.md), [23-implementation-phases](specs/23-implementation-phases.md) | Documentation inventory and review record |
| REQ-02 | Product Identity — master §2 | [00-project-overview](specs/00-project-overview.md), [01-product-requirements](specs/01-product-requirements.md), [20-ui-ux-design-system](specs/20-ui-ux-design-system.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-03 | SaaS Architecture — master §3 | [02-system-architecture](specs/02-system-architecture.md), [07-multi-tenant-architecture](specs/07-multi-tenant-architecture.md), [08-security-and-rls](specs/08-security-and-rls.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-04 | Tenant and Subscription Architecture — master §4 | [07-multi-tenant-architecture](specs/07-multi-tenant-architecture.md), [18-subscriptions-and-billing](specs/18-subscriptions-and-billing.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-05 | Database Engine and Architecture — master §5 | [03-database-architecture](specs/03-database-architecture.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-06 | Database Entity Hierarchy — master §6 | [05-entity-relationship-model](specs/05-entity-relationship-model.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md), [23-implementation-phases](specs/23-implementation-phases.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-07 | Global Company Directory — master §7 | [09-global-company-directory](specs/09-global-company-directory.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-08 | Private Tenant Company Profiles — master §8 | [09-global-company-directory](specs/09-global-company-directory.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-09 | People, Contacts and Affiliations — master §9 | [10-people-and-contacts](specs/10-people-and-contacts.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-10 | Opportunities and Applications — master §10 | [11-opportunities-and-applications](specs/11-opportunities-and-applications.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-11 | Dynamic Career Pipeline — master §11 | [12-pipeline-management](specs/12-pipeline-management.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-12 | Interviews, Assessments and Offers — master §12 | [14-documents-and-interviews](specs/14-documents-and-interviews.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-13 | Unified Activity and Communication Engine — master §13 | [13-activities-and-communications](specs/13-activities-and-communications.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-14 | Document Management — master §14 | [14-documents-and-interviews](specs/14-documents-and-interviews.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-15 | Database Naming Convention — master §15 | [04-database-naming-standards](specs/04-database-naming-standards.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-16 | Primary Key Standard — master §16 | [04-database-naming-standards](specs/04-database-naming-standards.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-17 | Foreign Key Standard — master §17 | [04-database-naming-standards](specs/04-database-naming-standards.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-18 | PostgreSQL Data Type Standards — master §18 | [04-database-naming-standards](specs/04-database-naming-standards.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-19 | Standard Table Column Ordering — master §19 | [04-database-naming-standards](specs/04-database-naming-standards.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-20 | Standard PostgreSQL DDL Reference — master §20 | [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-21 | Audit and Timestamp Standards — master §21 | [04-database-naming-standards](specs/04-database-naming-standards.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-22 | Indexing Standards — master §22 | [04-database-naming-standards](specs/04-database-naming-standards.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-23 | Row-Level Security — master §23 | [08-security-and-rls](specs/08-security-and-rls.md), [06-postgresql-schema-design](specs/06-postgresql-schema-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-24 | Deletion and Retention Standards — master §24 | [08-security-and-rls](specs/08-security-and-rls.md), [22-deployment-and-infrastructure](specs/22-deployment-and-infrastructure.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-25 | AI Intelligence Engine — master §25 | [15-ai-intelligence-engine](specs/15-ai-intelligence-engine.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-26 | Automation Engine — master §26 | [16-automation-engine](specs/16-automation-engine.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-27 | External Integrations — master §27 | [17-external-integrations](specs/17-external-integrations.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-28 | Subscription and Billing Architecture — master §28 | [18-subscriptions-and-billing](specs/18-subscriptions-and-billing.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-29 | Proposed Technology Stack — master §29 | [02-system-architecture](specs/02-system-architecture.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-30 | Application Architecture — master §30 | [02-system-architecture](specs/02-system-architecture.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-31 | API Design Standards — master §31 | [19-api-design](specs/19-api-design.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-32 | UI/UX Architecture — master §32 | [20-ui-ux-design-system](specs/20-ui-ux-design-system.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-33 | Security Requirements — master §33 | [08-security-and-rls](specs/08-security-and-rls.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-34 | Testing and Acceptance Requirements — master §34 | [21-testing-and-quality](specs/21-testing-and-quality.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-35 | Development Roadmap — master §35 | [23-implementation-phases](specs/23-implementation-phases.md) | Phase acceptance and domain-specific checks in linked specifications |
| REQ-36 | Required Local Project Structure — master §36 | [00-project-overview](specs/00-project-overview.md) | Documentation inventory and review record |
| REQ-37 | CLAUDE.md Engineering Governance — master §37 | [00-project-overview](specs/00-project-overview.md) | Documentation inventory and review record |
| REQ-38 | Architectural Decision Register — master §38 | [02-system-architecture](specs/02-system-architecture.md) | Documentation inventory and review record |
| REQ-39 | Final Execution Deliverables — master §39 | [23-implementation-phases](specs/23-implementation-phases.md) | Documentation inventory and review record |

## Reconciliation of the earlier package

The earlier package was generated without product context. Preserve it verbatim under plan/archive/pre-master-v1/ and use this package for new decisions. Changes now grounded in the supplied master include: career CRM identity; job-seeker-only accounts; initial personal tenants; private people/recruiters; person/contact separation; opportunity/application distinction; configurable career pipelines; `directory` schema naming; tenant/subscription separation; full eight-level hierarchy; SDBES and composite association-key exceptions; Vue selection and proposed stack; source phases 0–10.

Prior statements that these details were unknown now describe only the archived snapshot. Do not follow archived proposals over the supplied master. The physical design introduces proposed resolutions for provisional accounts, contact multi-role assignments, branch consistency and repeat application numbering; see DECISIONS.md. Full historical chat completeness remains unverified, but all 39 supplied source sections are preserved and mapped.

## MVP recommendation and coverage

Proposed first releasable manual core: phases 1–4 plus essential audit/security/export/deletion controls. This is a recommendation requiring user review, not approval of the final MVP. Phase 5 expands engagement (interviews, assessments, offers, documents, tasks and communications); phase 6 provider sync; phase 7 AI; phase 8 automation; phase 9 commercial billing; phase 10 production evidence. Security/privacy obligations apply before any real-user pilot, even when commercial functionality is deferred. Basic account ownership never depends on subscription state.

Every source target entity is listed with phase and access class in the physical schema inventory. Deferred entities require phase-specific detailed physical design before implementation. No selected feature is declared implemented or tested.
