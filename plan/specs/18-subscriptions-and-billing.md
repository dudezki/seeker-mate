# Subscriptions, entitlements and usage

## Purpose and scope

Separate the commercial entitlement boundary from the tenant data-ownership/security boundary (Master Specification §§4,28). Registration initially creates a private personal tenant for each job seeker. Upgrade, downgrade, renewal, cancellation and billing-provider changes must not recreate the tenant or transfer its records. Employer/recruiter subscriber types and collaborative workspaces are outside the initial release.

## Entity architecture

| Entity | Ownership and role |
| --- | --- |
| billing.subscription_plans | Restricted commercial plan catalog and versioned terms |
| billing.features | Stable feature/capability definitions; no prices embedded in frontend logic |
| billing.plan_features | Plan-feature mappings and approved allowance semantics |
| billing.subscriptions | Commercial contract/state attached to the existing tenant; provider IDs and validity period |
| billing.feature_entitlements | Effective tenant capability/limit grants with source and validity; server-authoritative |
| billing.usage_records | Tenant, feature, operation/run identity, quantity, unit, event time and dedup/reconciliation metadata |
| billing.invoices/payments | Restricted provider references and necessary accounting metadata; do not store raw card credentials |

Source §4 lists commercial entities under platform entities; the detailed hierarchy places them in `billing`. Use the `billing` schema consistently in the proposed physical layout while treating them as platform-managed commercial services. Membership and security ownership remain in `platform`. User/tenant access to restricted billing records is explicitly authorized, not globally shared.

## Business rules

Potential limits include active applications, contacts, document storage, AI allowance/credits, email connections, automation rules, advanced analytics and exports. Exact pricing, tiers, free limits and allowance units are unapproved product decisions. Do not silently block privacy/account exports behind a new paywall; reconcile statutory and product requirements before defining export entitlements.

Resolve effective entitlement on the backend for create/execute operations and in workers. Frontend indicators explain limits but are not enforcement. High-contention usage limits need an atomic reservation or equivalent transaction-safe counter, idempotent operation identity and release/reconcile rules. Count actual defined units: a queued AI run, failed provider call and successful evaluation may consume different approved units. Avoid double counting retries or recording estimated model cost as finalized payment truth.

Cancellation does not delete the tenant, CRM, documents or history. Proposed safe downgrade policy is preserve reads/data and limit new consumption, with final grace/overage behavior requiring approval. Never delete excess contacts/documents automatically on downgrade. Existing unfinished jobs must follow a documented policy when entitlement changes; sensitive external actions recheck current permission and entitlement before execution.

## Provider abstraction and payment lifecycle

Keep provider-specific SDK/webhook details behind a narrow adapter and preserve local stable identifiers. Validate signed provider events, deduplicate by provider event identity, handle out-of-order/replayed events and reconcile authoritative provider state. Do not trust a browser success redirect as proof of payment. Update subscription/entitlements transactionally with an audit record; asynchronous notifications follow a durable event mechanism when needed.

No provider is selected. Compare capabilities, supported markets/currencies, taxes, recurring billing, webhook reliability, data handling and cost before approval. Do not collect raw payment card information through custom CRM forms. Payment methods should remain provider-managed unless a separately justified and approved compliance architecture is established.

## Security and dependencies

Tenant entitlement decisions cannot grant cross-tenant data access or bypass RLS. Subscription administrators do not receive private CRM access by default. Cache keys include tenant and entitlement version, with explicit invalidation/revocation behavior; stale entitlement caches must not authorize restricted external actions indefinitely. Usage and invoice endpoints expose only the subscriber's authorized tenant data. Minimize accounting/diagnostic payloads.

Depend on [tenancy](07-multi-tenant-architecture.md), [schema](06-postgresql-schema-design.md), [security](08-security-and-rls.md), [AI](15-ai-intelligence-engine.md), [automation](16-automation-engine.md), [integrations](17-external-integrations.md) and [roadmap](../ROADMAP.md). A minimal commercial ownership/entitlement seam belongs in the foundation; paid provider integration can be deferred until the approved commercial phase.

## Acceptance criteria

Upgrade/cancel/re-subscribe retains the same tenant UUID and all owned data. Tenant A cannot read or consume B's entitlement/usage. Concurrent limit-consuming operations cannot exceed the approved reservation policy. Duplicate/out-of-order webhooks do not duplicate payments or permanently regress entitlement state. Cancellation does not trigger deletion. Workers honor approved current entitlements, and UI-only checks cannot bypass limits.

## Outstanding decisions

Approve billing provider, pricing/currency/tax policies, free-tier limits, grace/overage/refund behavior, usage units, feature-versioning, accounting retention and commercial launch requirements. Final MVP commercial scope remains subject to review; no paid service is provisioned now.
