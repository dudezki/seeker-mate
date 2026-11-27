# Seekers

**Career Relationship Management — the CRM built for job seekers.**

Your career. Your pipeline. Your future.

This is the planning and engineering specification package for Claude Code. Seekers manages career relationships, opportunities, applications, communications and career intelligence; it is more than a job application tracker. The authenticated subscriber is a job seeker. Recruiters and other professional people are private CRM entities, not initial platform account types.

## Current delivery

Documentation only. No app code, installed dependencies, database, migrations, paid services or infrastructure has been created. Detailed SQL and Mermaid blocks are design artifacts, not executed implementation.

The user-supplied [Master Project Specification v1.0](plan/sources/master-project-specification-v1.0.md) is preserved verbatim and provides the authoritative supplied requirements. The earlier partial-context documentation is preserved under plan/archive/pre-master-v1/. This package reconciles all 39 supplied source sections; complete older chat retrieval is still unverified.

## Start here

1. [Claude Code governance](CLAUDE.md).
2. [Planning guide and specification index](plan/README.md).
3. [Requirements and traceability](plan/REQUIREMENTS.md).
4. [Decision register and approval gates](plan/DECISIONS.md).
5. [Roadmap](plan/ROADMAP.md).
6. [Physical PostgreSQL design](plan/specs/06-postgresql-schema-design.md).

Shared approved company identities are separate from private tenant companies, people, contacts, applications, communications, AI and automation. PostgreSQL UUID identifiers, composite tenant FKs and RLS reinforce those boundaries. Tenant ownership remains stable through subscription changes. Vue 3 is selected; competing backend/authentication/ORM/hosting/billing choices remain explicitly proposed or outstanding.

Planning is in plan/. Documentation describing future implemented behavior belongs in docs/ and must cite actual evidence. The proposed manual-core MVP and unresolved physical/provider decisions require review before implementation. No production-readiness claim is made.
