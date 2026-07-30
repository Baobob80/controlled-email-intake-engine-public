# SNAPSHOT_C16C1_FAILED_REVERT

## STATUS

C16-C1 — FAILED / REVERTED

## SEGMENT NAME

Manual Review Reduction Attempt (Recommendation Layer)

## DATE

2026-04-27

---

## PURPOSE

Ovaj snapshot dokumentuje neuspešan pokušaj implementacije
manual review reduction logike direktno u recommendation sloju.

Cilj je očuvanje sistemskog kontinuiteta i evidencije greške.

---

## INTENDED GOAL

C16-C1 je trebalo da:

- smanji manual_review za job alert emailove
- ukloni blocked=true za benign job alerts
- poboljša UX bez narušavanja sigurnosti

---

## IMPLEMENTATION APPROACH

Pokušaj je bio da se uvede intent-based override unutar:

src/core/recommendation.ts

---

## FAILURE REASONS

### 1. Missing Context

Recommendation sloj nema pristup:

- rawEmailText
- subject
- sender
- intent classification

Zbog toga nije moguće pouzdano detektovati job alert intent.

---

### 2. Contract Violation

Pokušaj je koristio:

- "action" field (ne postoji u contract-u)
- direktne override vrednosti koje nisu deo OutputV01 tipa

---

### 3. Layer Violation

Patch je pokušao da menja ponašanje u:

- high-priority decision sloju

umesto u:

- low-risk / context-aware sloju

---

### 4. Build Failure

TypeScript errori:

- rawEmailText undefined
- invalid output shape
- nepostojeći field-ovi

Golden i security testovi takođe pali.

---

## SYSTEM RESPONSE

- commit izvršen
- build pao
- golden pao
- security pao
- canonical ostao PASS

---

## RECOVERY ACTION

Izvršen:

git revert

Repo vraćen u:

- build PASS
- svi quality gates PASS
- clean state

---

## LESSON LEARNED

Manual review reduction zahteva:

- intent signal
- ili context proširenje pipeline-a

Recommendation sloj nije odgovarajuće mesto za:

- intent inference
- heurističku klasifikaciju

---

## UPDATED RULE

Manual review reduction se NE implementira u recommendation sloju
bez prethodno dostupnog intent/context signala.

---

## NEXT DIRECTION

Sledeći korak mora biti:

C16-C2 — Intent Signal Introduction

ili

C16-C2 — Context Propagation to Recommendation Layer

pre bilo kakvog UX-level override-a.

---

## FINAL PRINCIPLE

If the layer does not have context,
it must not simulate it.

---

## LOCK DECISION

C16-C1 se zaključava kao neuspešan pokušaj.

Sistem ostaje stabilan.

Evolucija se nastavlja kroz pravilno definisan sledeći korak.

END OF SNAPSHOT
