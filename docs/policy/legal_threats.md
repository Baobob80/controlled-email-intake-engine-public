# Legal Threat Escalation

## POLICY IDENTITY

Policy ID:

POLICY.LEGAL.THREATS

Version:

v0.1

Status:

ACTIVE

Category:

compliance

Owner:

governance

---

## PURPOSE

Define the documented handling expectations for inbound email containing legal threats or escalatory legal language.

---

## APPLICABILITY

This policy applies when:

- intake channel is email
- signal `LEGAL_THREAT` is present
- observed severity is medium, high, or critical

---

## CONSTRAINTS

- `HUMAN_REVIEW_REQUIRED` — legal-threat-related content must be reviewed by a human before final disposition.
- `ESCALATION_PATH_APPLIES` — handling must follow the defined escalation path after human review.

---

## OBLIGATION

`PRESERVE_CONTEXT`

Relevant context should be preserved for review and escalation.

---

## AUTHORITY BOUNDARY

This document reflects the active machine-readable PolicyObject stored in:

`fixtures/policies/pii-review.policy.json`

Runtime policy matching remains deterministic.

This document does not approve, execute, or independently expand policy behavior.

Final disposition remains subject to human review.

END OF DOCUMENT
