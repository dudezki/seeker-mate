# Security and privacy

This is a proposed threat-model baseline, not a security audit or certification.

## Principal threats

Cross-tenant object access; composite-reference mistakes; RLS bypass; stale pool context; unauthorized directory verification; private CRM leakage into shared fields; malicious imports/attachments; overbroad support access; credentials in logs; export/download leakage; compromised dependencies or server credentials.

## Controls to specify and verify

- Server-side authentication, membership and action-level permissions; session lifecycle and revocation.
- Parameterized queries, allowlisted input fields and output schemas; safe rich-text rendering.
- RLS plus composite constraints, runtime least privilege and separated migration roles.
- Approved evidence sources and restricted directory verification authority.
- Tenant-scoped object storage metadata, expiring downloads, size/type checks and malware handling if files are approved.
- Secret management outside source control; rotation and redaction; no real customer data in test fixtures.
- Audit actor, tenant where applicable, action, target, outcome and correlation information without copying unnecessary private payloads.

Define retention, deletion, export rights, backup retention, data residency and legal obligations once market and deployment are known. Do not claim compliance based on generic controls. Consent/source licensing for directory ingestion and enrichment must be established before acquiring data.

Support access, account recovery, tenant deletion, directory merges and privilege changes require explicit design and audit coverage. Notifications must not reveal private data to an unauthorized recipient. Document incident ownership and response when deployment is selected.
