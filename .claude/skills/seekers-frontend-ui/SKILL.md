---
name: seekers-frontend-ui
description: Build or review the Seekers Vue 3 UI: shell, tables, Kanban, forms, accessibility, state (plan/specs/20, 19). Vue 3 + Vite + Tailwind + Pinia.
---

# Frontend UI work

Read `plan/specs/20-ui-ux-design-system.md` first. Vue 3 is selected. TypeScript, Tailwind CSS (setup per https://tailwindcss.com/docs/installation/using-vite, official Vite plugin), shadcn-vue and the charcoal/emerald/white palette are **proposed** — record tokens and component variants as a decision before coding.

## Rules
- Audience: an individual job seeker managing relationships; lead with next career action, compact dense lists with aligned columns, not nested cards. One primary action per page header.
- Keep "directory search" and "my private saved companies" visibly distinct. Say "People" for private CRM people. No employer/recruiter account types. Don't show inert nav for deferred phases (AI, automations, analytics).
- State: Pinia for shared session/cross-view state; component-local state stays local; reset all stores on logout/account change; never store secrets/tokens in browser storage; the store is not an authorization boundary.
- Routing: history mode, lowercase hyphenated slugs, opaque IDs where privacy requires, direct-link refresh fallback, no PII in URLs.
- Accessibility (WCAG 2.2 AA): visible focus, semantic landmarks, labelled fields with inline errors, status badges with text not colour alone, **keyboard alternative to Kanban drag**, dialogs trap/restore focus, `prefers-reduced-motion` respected. Verify contrast per theme.
- Motion: restrained; CSS/Vue transitions first, `motion-v` only if needed (https://motion.dev/docs/vue).
- Money shows currency + frequency; times render in the user's timezone.
- Every view needs loading, empty, error and permission-denied states.
- Verify at mobile/tablet/desktop with Playwright (preinstalled) + axe checks; report only what actually ran.
