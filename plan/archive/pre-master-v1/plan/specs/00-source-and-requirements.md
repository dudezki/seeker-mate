# Source and requirements register

## Available evidence

Current request (2026-11-27): create README.md, CLAUDE.md, plan/ROADMAP.md, plan/DECISIONS.md and comprehensive plan/specs/*.md at ~/Projects/seekers/; preserve shared verified directory, private tenant CRM, PostgreSQL UUIDv7 PK/FK standards, composite tenant FKs, RLS, modular architecture, and prior requirements; documentation only.

Referenced chat ID: 6b0945d5-5f7c-83ec-a4a6-9895a1875b1b. Retrieval returned five exchanges about handoff, no requirements discussion, attachments or older-page cursor. No recovered product specifications are available. Do not infer full context from the previous assistant's handoff-success claim.

| Requirement | Evidence | Specification | Future acceptance evidence |
| --- | --- | --- | --- |
| R01 Shared verified directory | Current request | 02 | Verification authorization and shared-read tests |
| R02 Private tenant CRM | Current request | 03, 06 | A/B tenant isolation tests |
| R03 PostgreSQL UUIDv7 identifiers | Current request | 05 | Schema and identifier tests |
| R04 Composite tenant FKs | Current request | 05 | Cross-tenant relationship rejection |
| R05 RLS | Current request | 06 | Runtime-role policy tests |
| R06 Modular architecture | Current request | 04 | Dependency and ownership review |
| R07 Documentation only | Current request | CLAUDE.md | File inventory; no app assets |
| R08 Complete prior requirements | Requested; unavailable | 12 | Reconciliation against full source |

## Classification rules

Confirmed: explicit requirements above. Proposed: all elaborated fields, workflows, module boundaries and acceptance criteria unless directly implied by a confirmed invariant. Unknown: historical details, product priorities and provider choices. A proposal does not become approved by appearing in a specification.

When history is supplied, record the source turn or document, exact requirement, status, conflicts and affected specs. Preserve alternatives and unresolved ambiguities. Do not mark R08 satisfied until all source material has actually been reviewed.
