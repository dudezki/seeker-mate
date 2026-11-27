# Roadmap

No dates or effort estimates are committed. All phases after documentation require implementation authorization.

## Phase 0 — Recover and approve the baseline

- Recover the original conversation/export and attachments.
- Reconcile every prior requirement, naming convention and deferred feature into the source register.
- Resolve priority questions, choose stack and deployment assumptions, approve MVP boundaries.
- Exit: signed-off product scope, traceability and architecture decisions; missing-history gate closed.

## Phase 1 — Design isolation and identity

- Specify identity, memberships, role matrix, directory authority and tenant lifecycle.
- Finalize entity dictionary, UUIDv7 generator, composite references and RLS role model.
- Define migrations, backups and a runnable isolation test strategy.
- Exit: reviewed schema and threat model, including privileged workflows and pooling behavior.

## Phase 2 — Foundation, when authorized

- Build modular skeleton, authentication and tenant selection.
- Add migrations, runtime roles, transaction-scoped context, audit events and CI checks.
- Exit: tenant A/B isolation and pooled-connection tests pass under the actual runtime role.

## Phase 3 — Shared directory

- Implement only the approved company fields and verification workflow.
- Add correction, provenance, duplicate/merge handling and tenant-safe linking.
- Exit: directory mutations respect authority; no private fields leak through search or audit output.

## Phase 4 — Private CRM

- Implement approved tenant company relationships and selected CRM capabilities.
- Extend tenant isolation to attachments, jobs, exports, caches and notifications.
- Exit: functional, permission, accessibility and recovery scenarios pass.

## Phase 5 — Release and handover

- Exercise deployment, rollback, backup restore and incident response.
- Validate operational ownership and approved retention/export/deletion rules.
- Exit: evidence-backed release review; unresolved material risks disclosed.

Current delivery establishes a provisional documentation baseline only. It does not close Phase 0 or authorize Phase 1 implementation.
