# Automation engine

## Purpose and scope

Design configurable trigger-condition-action workflows after the core CRM, career and event foundation (Master Specification §26). Automations are tenant private, permission checked, entitlement checked, auditable, observable and retryable. Consequential external actions need human approval unless a separately authorized automation expressly permits them. This planning document grants no present permission to send messages, apply for jobs or provision a queue.

## Entities and relationships

`intelligence.automation_rules` owns the tenant's workflow name, enabled/version state, initiating identity and approved policy. `automation_triggers` describes event/deadline input; `automation_conditions` defines typed predicates; `automation_actions` defines ordered allowlisted operations. Child references include tenant_id and parent rule identity. `automation_runs` records event/rule version, execution state, attempt count, next retry, outcome and safe diagnostic metadata. `action_approvals` binds a consequential action to a human decision, payload digest, tenant, approver, expiry and one-time execution state. Additional step-attempt/outbox tables are proposed only when durable recovery requires them.

Do not store arbitrary subscriber code or SQL in conditions/actions. Define versioned schemas and supported operators, bounded evaluation and typed references. Validate a complete rule before enabling; save changed definitions as a new version so past runs remain explainable. Tenant-owned condition/action references use composite FKs where relational; JSON configuration must not be a route around ownership checks.

## Trigger and action contract

Triggers include recruiter email, new application, stage transition, scheduled interview, follow-up/assessment deadlines, offer receipt and usage thresholds. Conditions include current application stage, elapsed response window, known sender, associated application, upcoming interview and subscriber preferences. Actions include private task/reminder creation, AI recommendation, follow-up draft, stage-change suggestion, authorized CRM mutation and notification. New action types require a permission, idempotency and approval contract.

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Evaluating
  Evaluating --> Skipped: conditions false
  Evaluating --> AwaitingApproval: consequential action
  Evaluating --> Executing: authorized internal action
  AwaitingApproval --> Executing: valid approval and recheck
  AwaitingApproval --> Cancelled: reject or expiry
  Executing --> Succeeded
  Executing --> RetryScheduled: retryable failure
  RetryScheduled --> Evaluating
  Executing --> Failed: terminal or exhausted
```

## Reliable processing and business rules

Use transactional outbox where a committed domain change must reliably trigger asynchronous work; approve the simplest durable mechanism compatible with the selected stack. The domain transaction writes an immutable event identity; dispatch is at least once and consumers deduplicate. Proposed dedup key: tenant, rule version, triggering event and action step. A retry must not repeat a completed external effect.

Workers establish trusted transaction-local tenant context, recheck current membership/permissions/entitlements and resolve references through domain services. Disabling a rule must stop unstarted actions according to an explicit cancellation policy; loss of entitlement does not delete CRM data. Define job timeouts, bounded exponential backoff, dead-letter/manual recovery and audit events. Distinguish retryable provider failures from revoked authorization or invalid references.

Human approval shows exact recipient, content, target and consequences. Approval is not a permanent bypass: bind payload/version, expiry and allowed scope; revalidate at execution. Concurrent workers claim approvals atomically. If an external timeout leaves delivery uncertain, reconcile using provider identity/idempotency before retrying. No model or workflow can grant itself wider permissions.

Prevent loops from rule-generated events using causation/correlation IDs, execution depth/rate limits and a defined rule-trigger policy. Time-based conditions must account for timezone and daylight-saving changes where applicable. Use UTC instants for due execution, not the worker host's local clock.

## Security and dependencies

Rules, run logs, approval payloads and diagnostic outputs are private tenant data. Logs omit credentials and minimize message content. Never load a foreign tenant connection from an untrusted job payload. Depend on [pipeline](12-pipeline-management.md), [engagement](13-activities-and-communications.md), [AI](15-ai-intelligence-engine.md), [integrations](17-external-integrations.md), [billing](18-subscriptions-and-billing.md), [schema](06-postgresql-schema-design.md) and [RLS](08-security-and-rls.md).

## Acceptance criteria

Duplicate event delivery causes one logical action. Tenant A cannot run B's rule or connection. Replayed/stale/changed approvals fail. Revoked membership/entitlement blocks unstarted execution. Worker retries survive crashes without duplicate outbound messages. Invalid rule JSON is rejected before enablement. Recursive triggers hit bounded limits. Disabled rules and cancelled jobs have visible, auditable outcomes.

## Outstanding decisions

Approve event/outbox schema, rule versioning, allowed operators/actions, approval lifetime, retry/loop limits, revocation semantics and separately authorized automation policy. Redis/BullMQ is proposed, not selected automatically.
