# Decision register

Status: **confirmed** means explicit in the current user request; **proposed** means newly elaborated here; **unresolved** needs evidence or a product decision. None of the proposals is represented as a recovered historical decision.

| ID | Status | Decision | Consequence |
| --- | --- | --- | --- |
| D01 | Confirmed | Name: Seekers; local project: ~/Projects/seekers/ | Keep project documentation together. |
| D02 | Confirmed | Documentation only for Claude Code | No implementation in this delivery. |
| D03 | Confirmed | Shared verified company directory | Separate shared company identity from private tenant relationships. |
| D04 | Confirmed | Private tenant CRM | No cross-tenant CRM disclosure. |
| D05 | Confirmed | PostgreSQL UUIDv7 PK/FK standards | Native UUID identifiers; FKs preserve referenced IDs. |
| D06 | Confirmed | Composite tenant foreign keys | Include tenant identity in ownership-sensitive references. |
| D07 | Confirmed | RLS | Database policies reinforce server authorization. |
| D08 | Confirmed | Modular architecture | Explicit boundaries and ownership. |
| D09 | Unresolved | Complete original requirements unavailable | Reconcile before approving the final baseline. |
| D10 | Proposed | Modular monolith as initial deployment | Lower operational complexity; preserve separable modules. |
| D11 | Proposed | Tenant-local company relationship links to shared company | Tenant notes and relationship state never enter shared records. |
| D12 | Proposed | Controlled verification and correction workflow | Ordinary CRM writes cannot publish directory changes. |
| D13 | Unresolved | Stack, provider, versions and delivery scope | Do not infer approval from generic preferences. |

For changes, append a dated decision with context, alternatives, rationale, effects, evidence and approval status. Mark superseded entries explicitly rather than erasing history. Recovered prior decisions must be compared with this register and conflicts surfaced.
