# Product and scope

Confirmed concept: Seekers is a SaaS combining shared verified company information with tenant-private CRM information. Target industry, personas, market and full workflows are not recovered.

## Proposed core journey

An authorized member selects their tenant, discovers a verified company, creates a private relationship to it and records tenant-private CRM information. Another tenant may reference the same company but cannot see that relationship or its private content. Directory corrections enter a controlled review process.

## Scope candidates requiring confirmation

Tenant onboarding, member invitations, roles, company search, company linking, private contacts, notes, tasks, opportunities, activity history, attachments and import/export are candidate capabilities. Their inclusion, terminology and priority are not approved. Billing, AI enrichment, outreach, integrations, automation and analytics remain undecided.

## Product invariants

- Shared company identity is distinct from tenant ownership of a commercial relationship.
- Linking to a directory company never grants another tenant access to CRM content.
- A verification indicator refers to defined evidence and scope; it is not an unqualified guarantee.
- Global visibility does not imply anonymous/public Internet access; access rules remain undecided.
- UUIDs do not confer permission and must not be treated as secrets.

## Acceptance outline

Demonstrate the same verified directory company linked independently by two tenants, private data remaining separate, unauthorized updates rejected, and directory corrections not silently changing tenant-authored content. Confirm the exact MVP before building these journeys.
