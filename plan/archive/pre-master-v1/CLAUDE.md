# Claude Code project instructions

Read README.md, plan/DECISIONS.md, plan/ROADMAP.md and plan/specs/00-source-and-requirements.md first. Follow the specification index for the affected area.

## Current authorization

Documentation only. Do not scaffold an app, install dependencies, download models, create a database, execute SQL, provision infrastructure, deploy, or start implementation without a subsequent user instruction authorizing it. SQL-like examples in specifications are design illustrations only.

## Preserve these requirements

1. Shared verified company directory and private tenant CRM are distinct data ownership domains.
2. PostgreSQL is the relational source of truth.
3. Entity primary identifiers use native UUID values generated as UUIDv7. FK fields use UUID and reference the parent's identifier; never generate an independent value for a foreign key.
4. Tenant-to-tenant-owned references use composite foreign keys including tenant_id. A globally unique UUID alone is insufficient to enforce tenant ownership.
5. Apply RLS to tenant-owned tables as defense in depth, with explicit runtime roles and safe transaction-scoped tenant context.
6. Keep a modular architecture with explicit ownership and controlled dependencies.

## Evidence discipline

The original requirements are only partially accessible. Never represent proposed details as recovered decisions. Confirmed requirements outrank proposals. Record conflicts and unresolved history in the decisions and questions registers. Do not silently replace an earlier decision when the missing history becomes available.

## Future implementation guidance

Inspect actual repository conventions and tools before selecting versions or generating code. Propose the smallest compatible stack and justify significant choices. Treat client tenant IDs, background-job payloads, imported data and model output as untrusted. Verify authentication and tenant membership server-side. Never expose credentials, disable isolation to pass a test, or use a privileged migration role at runtime.

Use relevant skills proportionately. Delegate useful substantial work only when authorized, verify agent availability, minimize sensitive context, and review results independently. Run appropriate checks and report their actual outcome and limitations. Keep documentation aligned with accepted changes. Do not claim production readiness from documentation review.
