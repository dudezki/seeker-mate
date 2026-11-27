# UX, accessibility and interface states

No design system, visual identity or frontend stack has been recovered or approved. These are proposed functional design criteria.

Distinguish shared directory facts from private tenant-authored information with clear labels. Show the active tenant persistently and confirm context for consequential actions. A verified badge must explain scope and freshness. Tenant switching must discard or safely partition previous tenant results, caches and pending actions.

Design each data surface for initial, loading, empty, populated, partial, stale, offline, permission-denied and failed states. Explain recoverable errors and preserve safe form input. Prevent duplicate submissions; keep pending feedback visible; support retry/cancellation when meaningful. Define behavior when leaving a page with unsaved changes or a job in progress.

Use semantic controls, accessible names, keyboard access, visible focus, error associations and status announcements. Do not communicate verification or status by color alone. Define responsive table/card behavior for small screens. Respect reduced motion and avoid animation required to understand state.

## Candidate surface inventory

Tenant selection, directory search/detail, private company relationship, verification review and membership management are proposed surfaces. Contacts, tasks and pipelines depend on approved scope. For each approved surface, add a state matrix, permissions, mobile behavior, recovery actions and acceptance examples before implementation.

Verify that switching from tenant A to B cannot briefly render A's private content; pending A requests must be cancelled or ignored. Permission revocation must not leave actionable stale controls or sensitive cached responses visible.
