# Planning guide

## Authority and reading order

Read the [supplied master specification](sources/master-project-specification-v1.0.md), [requirements](REQUIREMENTS.md), [decisions](DECISIONS.md) and [roadmap](ROADMAP.md). Then read the relevant domain specifications and dependencies. The supplied master is the baseline; elaborated choices marked proposed need review. Old provisional files under archive/ are historical only.

Planning remains separate from implemented-feature evidence in ../docs/. No application implementation is authorized by this package. Before each major implementation phase Claude Code must confirm the approved scope, execute appropriate checks and obtain approval before the next major phase, as the source requires.

## Specification index

- [00-project-overview](specs/00-project-overview.md)
- [01-product-requirements](specs/01-product-requirements.md)
- [02-system-architecture](specs/02-system-architecture.md)
- [03-database-architecture](specs/03-database-architecture.md)
- [04-database-naming-standards](specs/04-database-naming-standards.md)
- [05-entity-relationship-model](specs/05-entity-relationship-model.md)
- [06-postgresql-schema-design](specs/06-postgresql-schema-design.md)
- [07-multi-tenant-architecture](specs/07-multi-tenant-architecture.md)
- [08-security-and-rls](specs/08-security-and-rls.md)
- [09-global-company-directory](specs/09-global-company-directory.md)
- [10-people-and-contacts](specs/10-people-and-contacts.md)
- [11-opportunities-and-applications](specs/11-opportunities-and-applications.md)
- [12-pipeline-management](specs/12-pipeline-management.md)
- [13-activities-and-communications](specs/13-activities-and-communications.md)
- [14-documents-and-interviews](specs/14-documents-and-interviews.md)
- [15-ai-intelligence-engine](specs/15-ai-intelligence-engine.md)
- [16-automation-engine](specs/16-automation-engine.md)
- [17-external-integrations](specs/17-external-integrations.md)
- [18-subscriptions-and-billing](specs/18-subscriptions-and-billing.md)
- [19-api-design](specs/19-api-design.md)
- [20-ui-ux-design-system](specs/20-ui-ux-design-system.md)
- [21-testing-and-quality](specs/21-testing-and-quality.md)
- [22-deployment-and-infrastructure](specs/22-deployment-and-infrastructure.md)
- [23-implementation-phases](specs/23-implementation-phases.md)

## Open gates

Review the proposed MVP and physical resolutions; finalize authentication/bootstrap membership policy, ORM and provider choices; approve moderation rules and retention durations; validate isolated PostgreSQL migrations and isolation tests when implementation is authorized. Brand/domain/trademark availability is unverified. Proposed stack entries are not silently approved.

## Source preservation

Source v1.0 SHA-256: `3ac9bc271c50f606b3d6198f1b3f7f2225a3164c2e5bc889b108ec356b817ae3`. The unmodified source includes all supplied examples and the full target hierarchy. A later source version should be added separately with a reconciliation record. The archived prior package is retained for traceability and excluded from active instructions.
