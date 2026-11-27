# UI/UX design system

## Purpose, scope and product brief

Enable an individual job seeker to manage professional relationships and career pursuits as a coherent CRM. A person must be able to create company/person relationships without first creating an application. Vue 3 is selected. TypeScript, Tailwind CSS and shadcn-vue remain proposed tooling. Deep charcoal, emerald green and white are a proposed brand direction, not finalized tokens. No UI has been implemented or visually validated in this documentation task.

The interface should feel modern, professional and empowering through clear hierarchy, consistent controls and useful information density. Prioritize next career actions over decorative dashboards. The primary action varies with the task: add a company, record a relationship, save an opportunity or transition an application. Supporting search/filter actions should not compete visually with it.

## Information architecture and scope

| Navigation group | Target surfaces | Delivery treatment |
|---|---|---|
| Workspace | Overview, Career Pipeline, Opportunities | Manual core MVP recommendation, subject to approval |
| Relationships | Companies, People, Contacts | Distinguish identities from private relationships |
| Engagement | Inbox, Interviews, Tasks, Documents, Offers | Phase 5; manual pilot subset proposed |
| Intelligence | AI Assistant, Automations, Analytics | Deferred phases 7–8; avoid inert MVP navigation |
| Account | Settings, Integrations, Subscription | Settings foundation; advanced provider flows deferred |

Registration/onboarding creates a private personal tenant. Do not offer employer or recruiter account types. Future membership expansion must not force a collaborative-workspace interface into the initial release. Use “People” to mean private CRM people, not other platform subscribers. Directory search and private saved companies must have visibly different contexts.

## Design vocabulary and component architecture

Proposed semantic tokens cover background, surface, text, muted text, border, focus, primary action, danger, success, warning and information. Establish light/dark support only if approved; both require independent contrast verification. Use typography roles for page title, section label, body, table text and metadata; tabular numerals improve monetary/date comparisons. Define a small spacing scale, consistent control heights, restrained corner radii and limited elevation. Record actual token values and component variants in a design-system decision before coding.

Reusable patterns: application shell, page header with one primary action, search/filter toolbar, accessible table, record detail layout, relation picker, status badge with text, form field/error, confirmation dialog, toast/status region, empty state, skeleton and pagination. Use subtle dividers and aligned columns for CRM lists rather than nested cards. Monetary values always include currency and relevant frequency; timestamps render in the subscriber's timezone while preserving stored event meaning.

## Core screen contracts

| Surface | Information needed first | Primary action and constraints |
|---|---|---|
| Overview | Active pursuits, interviews, follow-ups due | Open next action; avoid misleading unfiltered totals |
| Directory search | Approved name, geography, domain, verification scope | Select existing company or create private provisional profile |
| Company profile | Shared organization block separated from private relationship block | Edit private relationship; correction proposal uses a separate path |
| Person detail | Identity, emails/phones/profiles, affiliation history | Establish/view professional contact without an application |
| Contact detail | Roles, relationship history, follow-up | Record an activity or schedule follow-up |
| Opportunities | Company, title, source, saved/shortlisted lifecycle | Save/research first; applying creates a distinct application |
| Application detail | Opportunity, current stage, history, contacts, documents | Transition with backend validation and history |
| Pipeline | Stage columns, cards, filters, pending transitions | Move via drag or keyboard-accessible command |

Verification badges explain what was verified, when and from what public scope; a badge is not a guarantee. Provisional profiles remain usable and private while moderation is pending. Company resolution must preserve links and explain conflicts without exposing another subscriber's usage.

## States, asynchronous behavior and recovery

| State | Required presentation and action |
|---|---|
| Initial/loading | Stable structure and loading announcement; avoid implying zero records |
| Empty | Explain the surface and offer an allowed first action |
| No search matches | Retain query/filters and offer clear/reset or provisional creation |
| Populated/partial | Show available content and specific failed regions with retry |
| Saving | Visible pending state and duplicate-submit prevention |
| Error | Actionable message; safe input retained; field errors associated with controls |
| Offline/stale | Explain freshness; disable unsafe mutations and permit safe retry |
| Permission denied | Explain unavailable capability without exposing another tenant's record |
| Conflict | Show refresh/review path; do not silently overwrite newer server state |
| Unsaved changes | Warn before meaningful navigation loss; define safe discard/save choices |

Search responses must be ignored if a newer query or tenant context superseded them. Tenant switching clears or partitions private caches before rendering the next view; late responses must not briefly reveal previous tenant content. Long jobs have an authorized status view and a return path after navigation. Do not promise cancellation after an irreversible external effect.

## Pipeline interaction

Provide a “Move to stage” menu/dialog usable with keyboard and touch alongside drag-and-drop. On selection, send the transition command; mark the card pending and prevent a second transition until resolved. Confirm the stage only on server success, append the history entry and announce the result. On failure restore the original placement and focus, retain the intended destination for retry, and explain a stale-version conflict. Stage ordering does not imply mandatory sequential progression. Archived or invalid target stages are unavailable. Use labels as well as colors for terminal outcomes.

## Accessibility, responsiveness and motion

Proposed quality target is WCAG 2.2 AA, to be validated against the actual delivered UI rather than claimed from this plan. Use native semantic controls, labeled forms, logical headings/landmarks, visible focus and predictable dialog focus return. Support keyboard completion of all workflows, text alternatives, zoom/reflow and screen-reader status announcements. Do not use placeholders as labels or color alone as meaning. Reduced motion must retain content, focus and completion behavior.

At narrow widths collapse navigation into an accessible menu; prioritize record identity, stage and next action in list rows. Provide an equivalent list/filter view when a full Kanban board cannot fit, without removing functionality. Touch targets, overflow menus and horizontal table behavior need real device/viewport validation. Avoid hover-only controls.

## Metrics and privacy

Target dashboard measures include total/active applications, saved opportunities, interviews, assessments, offers, follow-ups, response/conversion rates, time-to-hire and recommendations. Document denominator, date window, terminal outcomes, incomplete-data treatment and timezone before displaying a metric. AI recommendations remain deferred. No metric may infer another tenant's use of a shared company.

## Dependencies, acceptance and outstanding decisions

Depends on [product requirements](01-product-requirements.md), [directory](09-global-company-directory.md), [people](10-people-and-contacts.md), [pipeline](12-pipeline-management.md), [API](19-api-design.md). Accept only after keyboard-only, screen-reader, responsive, reduced-motion, loading/error/conflict and tenant-switch checks pass on implemented screens. Resolve final brand tokens/fonts, MVP navigation, metric definitions, account recovery flow and exact breakpoint behavior before visual implementation. No screenshots or rendered UI checks have occurred yet.
