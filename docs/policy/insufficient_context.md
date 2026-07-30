# Insufficient Context Manual Review

## POLICY IDENTITY

Policy ID:

POLICY.QUALITY.INSUFFICIENT_CONTEXT

Version:

v0.1

Status:

ACTIVE

Category:

operational

Owner:

governance

---

## PURPOSE

Define the documented handling expectations for inbound email that cannot be classified with sufficient confidence.

---

## APPLICABILITY

This policy applies when:

- intake channel is email
- signal `UNKNOWN_CATEGORY` is present
- observed severity is low or medium

---

## CONSTRAINT

`MANUAL_REVIEW_REQUIRED`

Unknown-category content must be reviewed by a human.

---

## OBLIGATION

`REQUEST_MORE_CONTEXT_IF_NEEDED`

A human may request more context when classification remains insufficient.

---

## AUTHORITY BOUNDARY

This document reflects the active machine-readable PolicyObject stored in:

`fixtures/policies/security-incident.policy.json`

Runtime policy matching remains deterministic.

This document does not approve, execute, or independently expand policy behavior.

Final classification and disposition remain subject to human review.

END OF DOCUMENT
