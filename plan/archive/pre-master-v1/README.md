# Seekers

Planning and Claude Code handover for a SaaS combining a shared verified company directory with a private tenant CRM.

**Documentation only. No application, database, migrations, dependencies, or deployment have been created.**

## Source and completeness

Prepared 2026-11-27 from the current user request and the accessible portion of [CRM SaaS Name Ideas](chatgpt-conversation://6b0945d5-5f7c-83ec-a4a6-9895a1875b1b). That source returned only five handoff-related exchanges, no earlier turns, no continuation cursor, and no attachments. Claims in those exchanges that context was carried forward are not evidence of the missing requirements. Complete historical preservation cannot currently be verified.

Requirements explicitly supplied now are authoritative. Additional detail in these documents is a proposed specification, not a recovered prior decision. Resolve [open questions](plan/specs/12-open-questions.md) and reconcile the original conversation before implementing affected features.

## Reading order

1. [Claude Code instructions](CLAUDE.md)
2. [Source and requirements register](plan/specs/00-source-and-requirements.md)
3. [Decisions](plan/DECISIONS.md)
4. [Roadmap](plan/ROADMAP.md)
5. [Specification index](plan/specs/README.md)

## Confirmed boundaries

- One shared verified company directory; tenant CRM data remains private.
- PostgreSQL, UUIDv7 primary identifiers and corresponding UUID foreign keys.
- Composite tenant foreign keys and row-level security (RLS).
- Modular architecture.
- This delivery is documentation only, intended for Claude Code.

No stack, hosting provider, billing plan, verification authority, or complete CRM feature set is claimed to be historically approved.
