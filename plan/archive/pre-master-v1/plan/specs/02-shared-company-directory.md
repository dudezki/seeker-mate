# Shared verified company directory

Confirmed: a shared verified company directory. The following lifecycle and fields are proposed.

## Ownership and data contract

A directory company has a UUIDv7 identifier and only approved shared facts. Candidate facts: legal/display name, normalized domain, registration jurisdiction and identifier where applicable, website and approved business location. Define visibility and data-source rights per field. Avoid collecting personal contact information by default.

Keep source/provenance, verification scope, reviewer, review time and status. Verification metadata may require restricted access even when selected company facts are shared. Domain equality alone must not automatically merge organizations.

## Proposed lifecycle

Submission → pending review → verified or rejected; verified records may become stale or require re-review. Authorized reviewers must inspect evidence. Define expiry and re-review rules before implementation. Avoid automatic verification merely because a tenant entered a company.

## Changes and duplicates

Tenant correction proposals cannot overwrite shared facts directly. Reviewers record the basis for changes. Preserve stable identifiers and auditable merge mappings. Merges must update references safely without merging tenant-private relationships or disclosing their existence. Define alias handling and reversibility before implementation.

Directory deletion must account for private references and retention; do not cascade deletion into tenant CRM. Prefer a defined retired/merged state pending the approved lifecycle policy.

## Acceptance

Unauthorized users cannot verify or edit shared facts; two tenants can read permitted shared fields; pending/retired records have deliberate visibility rules; correction evidence excludes private CRM material; duplicate merges preserve each tenant's private data; directory responses never return tenant relationship counts or private metadata.
