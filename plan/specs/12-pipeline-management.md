# Configurable career pipelines

## Purpose and scope

Implement subscriber-configurable application workflows, immutable transition history and trustworthy career analytics (Master Specification §11). Stages must be relational entities, not hardcoded database enums. Stage ordering is presentation order; it does not force every organization into a linear recruitment process. Saved and shortlisted remain opportunity states.

## Entities and constraints

`career.pipelines` contains tenant ownership, name, description, active/default indicators and timestamps. Proposed default uniqueness is one active default pipeline per tenant, using a partial unique index; approve default-selection behavior before implementation.

`career.pipeline_stages` contains UUIDv7 id, tenant_id, pipeline_id, name, code, description, sort_order INTEGER, display_color, stage classification, is_terminal, outcome classification and is_active. Require unique(tenant_id,pipeline_id,id) for composite references and unique(tenant_id,pipeline_id,code). Codes are stable references; renaming a stage does not change identity. Configurable classification/outcome validation is not permission to expose arbitrary HTML/CSS through display fields.

`career.applications` references `(tenant_id,pipeline_id,pipeline_stage_id)` to stages `(tenant_id,pipeline_id,id)`. This must be a database FK, not only a service check. `career.application_stage_history` records application, previous/new stage, transition time, actor user or automation run, reason and source. All tenant-owned references are composite. History records the applicable pipeline identity so historical transitions retain meaning if the application later moves pipelines.

## Default configuration

Seed a private configurable default with Applied, Screening, Interview, Assessment, Final Interview, Offer Received, Accepted / Hired; include Rejected, Withdrawn, Expired and Position closed as alternative terminal outcomes. Users may rename/reorder or add stages. Do not encode selected names as application logic. Use is_terminal/outcome classifications to drive closure and analytics, with semantic values defined and approved independently of display names.

```mermaid
sequenceDiagram
  participant U as Subscriber or authorized automation
  participant S as Transition service
  participant D as PostgreSQL transaction
  U->>S: application ID, target stage, expected version, reason
  S->>S: Check membership, permission and entitlement
  S->>D: Lock application; validate tenant/pipeline/stage
  D->>D: Update current stage and closure metadata
  D->>D: Append transition history and durable event if needed
  D-->>S: Commit one consistent transition
  S-->>U: Confirm new state or conflict
```

## Transition rules

The service validates current version/state and active target stage, then changes the row and appends history in one transaction. Initial creation records an initial history entry with null previous stage. Deduplicate retried transition commands with an approved idempotency key. Permit stage skipping/backward movement according to product rules, not numeric ordering. Terminal transitions set closed_at; reopening clears/adjusts it through an explicit audited command. No mutable duplicate application status is permitted.

A Kanban drag shows pending state and rolls back on failure; use expected version to stop two tabs overwriting each other. Provide a keyboard-accessible move-stage action. Proposed MVP rule: an existing application cannot change pipeline. A later approved cross-pipeline migration must validate a selected target stage and preserve original history; do not silently reinterpret old stage IDs. Deactivate referenced stages rather than deleting them; history-to-stage defaults RESTRICT. Stage merges and classification changes must preserve analytics semantics or retain snapshots/versioning, subject to approval.

## Analytics

History supports conversion, response, interview/assessment/offer rates, time-to-hire, time per stage, source effectiveness and compensation analysis. Specify denominator, date window, terminal outcomes, repeated attempts, reopened applications and timezone for each metric. Proposed duration calculation uses ordered transitions and current-time cutoff for an open interval; handle ties deterministically. Never infer recruiter response solely from a stage change. Detailed analytics can follow MVP, while preserving correct event history now.

## Security and dependencies

Pipeline CRUD, stage configuration, transition history and exports are tenant-isolated. Automation uses the same authorized transition service as interactive actions. Do not permit direct client updates that bypass history. Depend on [applications](11-opportunities-and-applications.md), [automation](16-automation-engine.md), [schema](06-postgresql-schema-design.md), [RLS](08-security-and-rls.md) and [UI](20-ui-ux-design-system.md).

## Acceptance criteria

Change stage names/order without code or migrations. Reject a stage from another tenant or pipeline at the database boundary. A failed transaction leaves neither a changed stage nor orphan history. Retry creates one transition; conflicting clients receive a recoverable conflict. Deactivated stages retain historical references. Screen-reader/keyboard users can complete every move. Reopening preserves history under approved rules; MVP pipeline reassignment is rejected, and any later migration requires separate acceptance evidence.

## Outstanding decisions

Approve transition restrictions, history correction policy, default pipeline semantics, stage snapshots/versioning and analytics definitions. Confirm MVP support for multiple pipelines and cross-pipeline moves; architecture must support configuration even if advanced UX is deferred.
