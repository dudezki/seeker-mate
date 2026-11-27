---
name: seekers-phase-gate
description: Enforce Seekers phase execution protocol, decision register and milestone reporting before/after each implementation phase (CLAUDE.md, plan/specs/23).
---

# Phase gate

Before work: confirm user has authorized the phase (CLAUDE.md currently says **documentation only**); read `plan/specs/23-implementation-phases.md`, relevant specs, `plan/DECISIONS.md`; list blocking Proposed/Outstanding decisions and ask the user to resolve them.
During: implement in dependency order (migrations -> domain -> API -> UI); don't silently change scope/architecture; no paid services or new dependencies without approval; never commit secrets.
After: run phase checks (tests, RLS suite, a11y, security audit), write `docs/milestones/phase-N.md` with actual results/limits (implemented vs planned), update `plan/DECISIONS.md`, then **stop and ask approval** for the next phase.
