# Validation and acceptance

No application tests have been run because no application is being delivered. These are proposed future gates, with evidence to retain when implemented.

| Area | Required scenario | Pass condition |
| --- | --- | --- |
| UUID | Generate and persist entity IDs; reference parents | Valid chosen UUIDv7 generator; native uuid columns; FKs preserve parent IDs |
| Constraints | Tenant A child references tenant B parent | Rejected by composite FK independent of application filtering |
| RLS reads | A queries B ID/list/count | No B data under actual runtime role |
| RLS writes | Insert/update/delete with foreign tenant | Denied by database policy and server permissions |
| Context | Missing tenant, failed transaction, reused pool | Fails closed; no previous tenant context survives |
| Membership | Removal, role change, multiple tenants | Current authorization respected across requests and jobs |
| Directory | Member attempts verification/shared mutation | Only approved authority succeeds |
| Directory linking | Two tenants link one shared company | Separate private content; shared facts remain shared |
| Search/storage | Cache, index, export, attachment access | No cross-tenant result, metadata or download access |
| Async | Retry, cancellation, duplicate submit | Defined durable outcome; no duplicate external effects |
| UX | Keyboard, small screen, error/retry, tenant switch | Accessible actions and no stale private-content display |
| Operations | Backup restore, migration and rollback drill | Documented recovery within approved objectives |

Use unit tests for domain rules, integration tests against real PostgreSQL for FKs/RLS and transaction behavior, and end-to-end checks for essential user journeys. Do not substitute mocked database tests for policy verification. Include schema policy coverage, permitted positive cases and deliberate negative cases.

Each result should identify commit, environment, versions, command/check, runtime database role, outcome and limitations without secrets. Builds/lint/type checks support quality but do not prove isolation. Performance thresholds and release criteria require approved expected scale.

Documentation delivery checks: required files exist, Markdown links resolve, classification is explicit, no app implementation is present and source limitations are disclosed. This does not establish complete historical requirements coverage.
