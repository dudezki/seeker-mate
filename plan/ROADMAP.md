# Development roadmap

All phases are planned. No implementation phase is started or approved by this documentation task. Keep the source numbering 0–10; do not collapse the product into a tracker.

**Proposed MVP:** phases 1–4 manual relationship and career core, with necessary audit, privacy export/deletion, operational and security controls. User review is required. Engagement breadth in phase 5 may be included in a later pilot after explicit scope approval. Integrations, AI, automation and commercial provider billing are deferred capabilities, not removed requirements. Production/readiness controls apply before any real-user release regardless of numbering.

| Phase | Dependencies | Scope | Exit criterion |
| --- | --- | --- | --- |
| 0 — Planning and engineering foundation | none | Documentation, ERDs, SDBES, physical baseline, security model, migration strategy and acceptance | Review package and explicitly approve foundational choices; implementation still requires authorization |
| 1 — Platform foundation | 0 | Auth, registration, personal tenant provisioning, PostgreSQL roles/RLS, migrations, reference data and test foundation | Membership bootstrap, runtime-role isolation, subscription-independent ownership and recovery strategy verified |
| 2 — Global company directory | 1 | Companies/branches/domains/aliases, search, private provisional profiles, submissions, verification and deduplication | No automatic publication; private operations continue while pending; branch and resolution integrity pass |
| 3 — CRM relationships | 1, 2 | People, channels/profiles, contacts/multi-role classifications, affiliation history and relationship timeline projection | Contacts without applications, history preservation and composite ownership constraints pass |
| 4 — Career pipeline | 1, 2, 3 | Opportunities/sources, applications, configurable pipelines/stages, transition history and Kanban | Atomic transitions, stage/pipeline consistency and manual career journeys pass |
| 5 — Engagement management | 3, 4 | Unified activities, manual communications, interviews/assessments, tasks/reminders, documents and offers | Versioned private files, correct scheduling/timezones, private compensation and authorized associations pass |
| 6 — External integrations | 5 | Gmail/Outlook/calendar, sync, classification and application association | OAuth scopes/tokens/webhooks/retry/deduplication/revocation isolated and tested |
| 7 — AI intelligence | 4, 5; 6 for provider-ingested inputs | Model routing, evaluations, resume/job matching, preparation, assistant, recommendations and usage tracking | Tenant retrieval/vector isolation, prompt injection, evaluations, cost limits and approvals pass |
| 8 — Automation | 5; 6/7 per action | Events, trigger-condition-action rules, approvals, retries and monitoring | Permission/entitlement checks, duplicate-event suppression and consequential-action approval pass |
| 9 — Commercial SaaS | 1; usage contracts from 6–8 | Plans, entitlements, provider billing, usage metering, administration and privacy operations | Signed/idempotent billing events; cancellation preserves tenant; commercial policies approved |
| 10 — Production readiness | approved release scope plus relevant phases | Security review, cross-tenant penetration testing, performance, observability, disaster recovery and operations | Release evidence and accepted risks reviewed; no unresolved material isolation/privacy defects |

## Working rules

Plan phase work against approved dependencies; address cross-cutting security before feature release. The phase 3 relationship timeline uses CRM history until the unified phase 5 activity engine is approved; avoid creating a competing permanent timeline system. Record business transitions durably in phase 4; later activity projection can consume them without replacing the source of truth.

Before each major phase: read relevant specs, confirm scope/provider choices, implement only authorized work, execute acceptance tests, record actual results and limitations in docs/milestones, then obtain approval before proceeding. No calendar dates, budgets or estimates are committed.

See [implementation phases](specs/23-implementation-phases.md) and [quality gates](specs/21-testing-and-quality.md) for detailed acceptance. The source hierarchy and [physical design](specs/06-postgresql-schema-design.md) identify MVP versus deferred entities.
