# SNAPSHOT C17-C2.1 — V06 SHADOW AUDIT PATH

## STATUS

C17-C2.1 — LOCKED

## PURPOSE

Uvođenje v0.6 audit layer-a kao paralelnog (shadow) execution path-a
bez uticaja na postojeći canonical v0.5 sistem.

---

## KEY ARCHITECTURAL DECISION

v0.5 i v0.6 su striktno razdvojeni:

- v0.5 → canonical output (source of truth)
- v0.6 → shadow execution (non-canonical)

---

## IMPLEMENTATION

Uvedeno:

- evaluateAdmissibility(signals)
- buildAuditRecordV06()

U index.ts:

- admissibility se računa nakon signal evaluacije
- buildAuditRecordV06 se poziva paralelno sa v0.5 audit builder-om
- rezultat se NE vraća u output

```ts
const auditRecordV06 = buildAuditRecordV06(...);
void auditRecordV06;
