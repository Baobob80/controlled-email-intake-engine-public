# Credential Exposure Handling

## POLICY IDENTITY

Policy ID:

POLICY.SECURITY.CREDENTIALS

Version:

v0.1

Status:

ACTIVE

Category:

security

Owner:

governance

---

## PURPOSE

Define the documented handling expectations for inbound email containing credential-like or secret-like content.

---

## APPLICABILITY

This policy applies when:

- intake channel is email
- signal `CRED_IN_TEXT` is present
- observed severity is high or critical

---

## CONSTRAINTS

- `HUMAN_REVIEW_REQUIRED` — credential-related content must be reviewed by a human before final disposition.
- `SENSITIVE_HANDLING` — credential-like content must be handled under sensitive-content procedures.

---

## OBLIGATION

`ESCALATE_SECURITY_IF_CONFIRMED`

Escalation applies if human review confirms credential exposure.

---

## AUTHORITY BOUNDARY

This document reflects the active machine-readable PolicyObject stored in:

`fixtures/policies/credential-handling.policy.json`

Runtime policy matching remains deterministic.

This document does not approve, execute, or independently expand policy behavior.

Final disposition remains subject to human review.

END OF DOCUMENT
