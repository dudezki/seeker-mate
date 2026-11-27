# Modular architecture

Confirmed: modular architecture. Proposed initial shape: modular monolith with PostgreSQL, avoiding premature distributed services. Frontend, backend framework, ORM, queue and deployment provider remain unresolved.

| Proposed module | Owns | Boundary |
| --- | --- | --- |
| Identity | Users, sessions, authentication | Supplies authenticated identity; does not grant tenant membership by itself |
| Tenancy/access | Tenants, memberships, roles | Resolves authorized active tenant and capabilities |
| Directory | Shared companies, verification, corrections | Privileged controlled writes; no CRM fields |
| CRM | Tenant relationships and approved CRM entities | Tenant-scoped commands and queries |
| Audit | Security and business event contracts | Restricted access; data minimization |
| Jobs/files | Authorized asynchronous work and object references | Revalidates tenant context and permissions |

Modules own their tables and expose explicit services/contracts. Avoid direct cross-module mutations. Enforce dependencies in code review and available static tooling. Database constraints still protect references across modules. Transactions span tightly coupled relational invariants; external effects use a durable outbox or equivalent only if needed and approved.

Cross-cutting components may provide request IDs, validation and transaction helpers, but must not hide authorization decisions. Background workers use the same domain rules. Document consistency, retry and failure behavior when adding a new integration.

## Review criteria

Each entity has one owning module. Directory operations cannot write CRM data implicitly. Business logic remains testable outside transport handlers. A new capability fits an existing boundary or has a documented reason for a new one. Framework details do not dictate product ownership.
