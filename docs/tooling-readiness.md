# Tooling readiness (proposed, nothing installed)

CLAUDE.md forbids installing dependencies or scaffolding until implementation is authorized. This lists what each concern will need; approve before install.

| Concern | Proposed tool | Notes |
|---|---|---|
| DB runtime | PostgreSQL 18 via Docker (`postgres:18`) | Sandbox has psql 16 (no native uuidv7()); Docker present, image pull unverified |
| Migrations | Drizzle Kit or approved ORM tool | ORM decision outstanding |
| DB tests | pgTAP or Vitest + real `seekers_app` role | Must test as runtime role |
| SQL lint | squawk / sqlfluff | Migration safety/naming |
| Backend | Node 22 + TypeScript (+ NestJS proposed) | Node 22.23 present |
| Validation/API | Zod or class-validator; OpenAPI | Contract in docs/api |
| Frontend | Vue 3, Vite, Tailwind (official Vite plugin), Pinia, Vue Router | motion-v only if needed |
| Unit/E2E | Vitest, Playwright (preinstalled), axe-core | a11y checks |
| Security | gitleaks, semgrep, npm audit/osv-scanner, ZAP baseline | none currently installed |
| Repo skills/agents | `.claude/skills/seekers-*`, `.claude/agents/*` | created |
