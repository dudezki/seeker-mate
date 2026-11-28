---
name: seekers-security-audit
description: Run a Seekers security audit or protocol review: tenant isolation, authn/z, secrets, privacy, AI/prompt-injection, dependencies. Produces evidence-based findings.
---

# Security audit

Protocol and checklist: `docs/security/audit-protocol.md`. Threat model: `plan/specs/08-security-and-rls.md`.

## Procedure
1. Scope: which phase/modules/diff. Read the relevant specs and `plan/DECISIONS.md`.
2. Walk the checklist; for each item record **Evidence** (command + output, test name, file:line) or mark `NOT VERIFIED`.
3. Run what is available: secret scan, dependency audit, SAST, RLS guard queries, negative tests. State which tools were absent.
4. Report findings by severity (Critical/High/Medium/Low/Info) with file:line, exploit scenario, fix, and owner. Separate *confirmed* from *suspected*.
5. Write results to `docs/milestones/` (no secrets). Never claim certification or "secure"; only "no findings in scope X by method Y".
Focus areas: IDOR/guessed IDs, cross-tenant refs, privileged runtime role, stale pool context, private->shared promotion, credential storage, prompt injection from emails/docs, export/AI retrieval leakage, webhook replay.
