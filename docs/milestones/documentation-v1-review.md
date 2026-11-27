# Documentation baseline v1 — review record

Date: 2026-11-27. Delivery type: planning and engineering specifications only. Implementation phases: not started.

## Source and scope

The user-supplied master v1.0 is retained unmodified in plan/sources. All 39 numbered source sections map to plan/REQUIREMENTS.md. The package contains the requested 24 numbered specifications, complete target hierarchy, conceptual/logical Mermaid diagrams and a proposed physical baseline for 47 manual-core MVP tables. All 98 source target entities have a phase/ownership inventory. The final MVP remains a proposal requiring review; deferred capabilities have not been removed.

## Independent review and corrections

A separate review pass identified branch-validator privilege/publication conflicts, stage-history pipeline mismatch, company-verification provenance mismatch, a geography restriction and contract/type drift. The design now specifies a restricted non-login integrity-role function path, scoped lock visibility without row-write permission, branch identity immutability, compound evidence/history keys, optional region handling and aligned provisional/concurrency types. Those fixes are documented proposals; they have not been validated against a running PostgreSQL server.

## Verification evidence

Static checks verified: required paths and nonempty Markdown, 24 numbered specs, balanced fenced code blocks, resolving relative links, all 39 source groups mapped, byte-identical source preservation, all 98 inventory entities present, all 47 proposed table definitions present, FK target/column existence, identifier length and tenant ENABLE/FORCE RLS policy coverage. Final on-disk copy and historical archive checks are performed during delivery.

These are documentation consistency checks, not application tests. SQL syntax/privileges/concurrency behavior must be exercised against real PostgreSQL after implementation authorization. Mermaid blocks were checked as source and for balanced fences; rendered diagram output was not tested. No build, application test, security audit, penetration test or production-readiness check has occurred.

## Outstanding approvals

MVP boundaries; PostgreSQL 18/ORM/authentication and membership bootstrap design; hosting/storage/queue/billing providers; company moderation/freshness/merge recovery policies; retention durations; provisional resolution and repeated-application rules; stage classification and advanced pipeline changes. Provider purchases, application implementation and progression between major implementation phases require the approvals specified in CLAUDE.md.
