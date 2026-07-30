# SNAPSHOT C17-C3.2 — DUAL VALIDATOR

## STATUS

C17-C3.2 — LOCKED

## PURPOSE

Uvođenje paralelnog validatora za v0.6 output,
bez izmene postojećeg canonical validatora (v0.5).

---

## KEY DECISION

Validacija je razdvojena:

- v0.5 → assertValidOutput (canonical)
- v0.6 → assertValidOutputV06 (parallel)

---

## IMPLEMENTATION

Kreiran:

src/validation/outputValidatorV06.ts

Validator proverava:

- output_version = v0.6
- audit.contract_version = v0.6
- audit_record.contract_version = v0.6
- prisustvo admissibility
- strukturu admissibility zapisa

---

## WHAT WAS NOT CHANGED

- outputValidator.ts
- canonical validation (v0.5)
- runCanonicalProof
- golden fixtures
- CLI behavior
- policy logic
- decision logic

---

## QUALITY GATES

- build → PASS
- docs → PASS
- golden → PASS
- security → PASS
- canonical → PASS

---

## RESULT

Sistem sada podržava:

- canonical validation (v0.5)
- parallel validation (v0.6)

bez konflikta između verzija.

---

## GOVERNANCE PRINCIPLE

Validacija ne uvodi istinu.

Validacija proverava istinu.

---

END OF SNAPSHOT
