# Global company directory and private company profiles

## Purpose, scope and authority

Implement the hybrid organizational identity boundary specified in Master Specification §§3, 7–8, 17 and 24. Approved public company facts are shared; each subscriber's relationship to an organization remains private. Company branches are shared organizational records, not recruiter identities. Ordinary subscribers search/reference approved records and submit corrections; they never receive unrestricted shared-data mutation rights. Provisional resolution below is a **proposed physical design requiring approval**, not a previously finalized source decision.

## Entities and relationships

| Entity | Data and ownership | Relationships and rules |
| --- | --- | --- |
| directory.companies | Legal/display name, website, logo, industry, description, LinkedIn/careers URLs, verification state, timestamps | Optional parent company; self-parent prohibited; organizational graph must not create invalid parent cycles |
| directory.company_branches | Branch name/type, location references, address, coordinates, headquarters flag, verification | One company to many branches; unique(company_id,id) supports branch-company FK |
| directory.company_domains | Domain, company, source and verification | Multiple domains per company; do not impose global domain uniqueness |
| directory.company_aliases | Company, alias, alias type | Trading/former names and spelling variations; name similarity is not identity proof |
| directory.company_relationships | Two company references, relationship classification, public evidence | Public parent/subsidiary/agency/outsourcing/affiliate relationships only; confidential clients stay private |
| crm.tenant_companies | Tenant-private company relationship and preferences | UUIDv7 id, tenant_id; optional company_id pending resolution; unique(tenant_id,id), unique(tenant_id,company_id) |
| governance.company_submissions/change_requests | Restricted submitted public facts and review state | Tenant ownership for subscriber submissions plus separately authorized moderation path |
| governance.company_verifications/data_sources/merge_history | Evidence, scope, retrieval/review time, reviewer, source rights, merge mapping | Restricted governance; no private CRM payload copied into shared evidence |

Use the physical schema's SDBES constraints, indexes and deletion rules. Private fields include custom display name, status, priority, interest, salary/currency, rating, favorite/archive flags; they never appear in shared responses or aggregate counts. Subscriber-visible verification badges state scope and freshness, not a universal guarantee.

## Provisional company architecture

Proposed `crm.tenant_companies` additions: nullable `company_id`, `provisional_name VARCHAR(255)`, and `resolution_status VARCHAR` constrained to provisional/resolved. Provisional rows require a nonblank provisional_name and no preferred branch; resolved rows require company_id. Retain the same private UUID throughout resolution. A subscriber can add people, opportunities and applications against that private ID immediately, without moderation delay. Multiple provisional rows are permitted because identity is not yet established.

```mermaid
flowchart LR
  Search[Search approved companies] --> Match{Reliable match?}
  Match -->|Yes| Link[Create private tenant company]
  Match -->|No| Private[Create private provisional company]
  Private --> Work[Continue private CRM work]
  Private --> Submission[Restricted public-facts submission]
  Submission --> Review[Authorized evidence review]
  Review -->|Approve or match| Resolve[Resolve private company link]
  Review -->|Reject| Keep[Keep private provisional record]
```

The moderator approves directory facts, not private relationship data. A separate authorized tenant-resolution command links the private row. If the tenant already has a resolved profile for that company, the unique constraint must reject blind resolution. Propose an explicit consolidation preview: select survivor, reconcile conflicting private fields, repoint same-tenant children, retain a private alias/audit mapping, then retire the duplicate atomically. Do not silently delete history or reveal another tenant's participation. A global company merge needs approved mapping, branch reconciliation and tenant-by-tenant private conflict handling; privileged directory moderation alone must not grant CRM access.

## Business rules and constraints

Deduplicate using legal identity, normalized names, aliases, jurisdiction, lawfully sourced registration identifiers, domains and verified evidence together. Do not auto-merge ambiguity. Branch preferences use `(company_id, preferred_branch_id)` to directory branches. Opportunities/affiliations require equivalent integrity plus tenant-company ownership checks. Directory and tenant deletion defaults to RESTRICT; retirement/merging preserves identities and references. Public accessibility alone does not establish commercial reuse or logo rights.

## Security, implementation and dependencies

Depend on tenancy, reference lookups, governance review permissions and [schema design](06-postgresql-schema-design.md). Search suggestions, pending submissions, source evidence and errors must not disclose who saved/applied/contacted a company. RLS protects private/provisional rows; approved directory projection excludes restricted fields. Reference [security/RLS](08-security-and-rls.md) and [people](10-people-and-contacts.md).

## Acceptance criteria

Two tenants link the same company and retain independent preferences. A provisional company supports a complete private opportunity/application journey before review. Subscribers cannot publish facts directly. Unverified submissions are invisible to other tenants. Wrong-company branches fail database enforcement. Concurrent resolutions cannot duplicate resolved profiles. Reviewed consolidation preserves all child records and creates an audit event. Name/domain similarity alone never causes an automatic merge.

## Outstanding decisions

Approve provisional columns/consolidation design; define verification authority, source licensing, freshness, headquarters multiplicity and moderation SLAs. Finalize global merge recovery and tenant conflict escalation before implementing those commands.
