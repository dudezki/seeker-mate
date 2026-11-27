# AI intelligence engine

## Purpose, scope and status

Design tenant-scoped career intelligence after the CRM and career foundation (Master Specification §25). Proposed capabilities include job-description analysis, resume compatibility/tailoring, skills gaps, cover letters, email classification/application association, status suggestions, interview/assessment preparation, follow-up and compensation/career recommendations. These are target capabilities, not an approved MVP promise or authorization to call external models now. pgvector and the precise orchestration service remain proposed technologies.

## Architecture and entities

```mermaid
flowchart TD
  Input[Private tenant data] --> Auth[Membership, purpose and entitlement checks]
  Auth --> Retrieval[Tenant-scoped ingestion and retrieval]
  Retrieval --> Route[Vendor-agnostic model router]
  Route --> Run[Structured inference and evaluation]
  Run --> Proposal[Recommendation or proposed action]
  Proposal --> Approval[Human review for consequential action]
  Approval --> Execute[Authorized domain command]
  Run --> Usage[Private usage and cost records]
```

| Entity | Ownership and role |
| --- | --- |
| intelligence.ai_providers/ai_models | Restricted configuration and supported model capability metadata; no subscriber credentials in shared catalogs |
| ai_conversations/ai_messages | Private conversation history, role, content and source references |
| ai_runs | Tenant, actor, capability, prompt version, model/configuration, state, input reference fingerprint, timing and outcome |
| ai_insights/ai_evaluations | Private typed recommendation, supporting evidence, uncertainty and evaluation results |
| ai_usage_records | Tenant/run-scoped token quantities, estimated/final cost, currency and provider billing reconciliation |
| embeddings | Tenant, source/version, chunk reference, model/dimension, vector and lifecycle metadata |
| action_approvals | Proposed action, approver, immutable payload binding, expiry and execution state; shared with automation module contract |

User-provider connections/secrets use the integration credential boundary rather than plain model configuration fields. Exact provider ownership options and approved vendors require separate decisions.

## Retrieval and execution rules

Authenticate and authorize before retrieval; apply tenant filtering inside SQL/vector retrieval, not only after results return. RLS applies to embeddings and source/chunk metadata. Use FK-backed source associations where practical; new source-link tables need explicit approval. A single vector column/index cannot silently mix incompatible dimensions or embedding spaces: record model/version and approve a partition/table strategy before introducing a second embedding model.

Private data cannot train cross-tenant models or become shared intelligence without an independently authorized policy. Never promote private content into directory records. Establish provider data handling, regions, retention and consent before transferring resumes or messages externally; local model execution is an option only after actual availability is verified.

Treat retrieved emails, documents and web text as untrusted data, including instructions embedded in them. Models do not select arbitrary SQL, tenant IDs or credentials. Tools expose allowlisted operations with server-side permissions; no model output bypasses domain authorization or subscription checks. Validate structured outputs against a versioned schema; reject malformed/unsupported actions. Recommendations show evidence/uncertainty and are not presented as verified facts.

## Consequential actions and reliability

Sending messages, submitting applications and accepting offers require human approval unless a separately authorized automation explicitly covers that exact action. Approval must bind tenant, actor, target, recipients and material payload; changed content or expired authorization requires reapproval. The execution service rechecks membership, permissions, entitlements and current state. Model-generated drafts are never proof of sending.

Runs track pending/running/completed/failed/cancelled states, provider request IDs and bounded retries. Idempotent commands prevent duplicate effects. Record prompt/model versions and cost estimates separately from actual invoiced costs; never label estimates as billing truth. Apply budget reservations/limits before expensive execution and reconcile usage afterward.

## Evaluation and acceptance

Use a versioned evaluation set with synthetic or explicitly authorized private fixtures. Assess factual grounding, schema validity, task usefulness, false associations, unsafe actions, prompt injection and tenant leakage. No universal numerical score threshold is invented here; approve capability-specific quality gates before release. Adversarial tests must attempt retrieval from another tenant, malicious email instructions, forged tool calls, stale approvals and unsupported model output.

Success requires private retrieval under the real runtime role, no cross-tenant chunks, no external action without valid approval, reproducible run metadata, retriable failures without duplicate action and cost records explainable by provider/run IDs. Test deletion of source documents also invalidates related embeddings/retrieval caches.

## Dependencies and outstanding decisions

Depend on [CRM/career](11-opportunities-and-applications.md), [documents](14-documents-and-interviews.md), [automation](16-automation-engine.md), [integrations](17-external-integrations.md), [billing](18-subscriptions-and-billing.md) and [security](08-security-and-rls.md). Approve provider/model routing, privacy terms, prompt registry/version storage, embedding dimension/strategy, budgets, evaluation thresholds, source-chunk FK design and exact AI MVP scope before implementation.
