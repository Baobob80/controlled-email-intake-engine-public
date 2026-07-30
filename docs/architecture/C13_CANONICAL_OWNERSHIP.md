# C13 — CANONICAL OWNERSHIP

## STATUS

C13-A — VERIFIED DRAFT

Ovaj dokument ne uvodi novu arhitekturu.

Njegova svrha je da eksplicitno definiše:

- gde canonical truth nastaje
- ko ga proverava
- ko ga dokazuje
- ko ga samo projektuje
- kako se sprečava canonical drift

---

## CORE PRINCIPLE

Canonical is not merely a format.

Canonical is an ownership boundary.

---

## CANONICAL TRUTH RULE

SYSTEM TRUTH = CANONICAL OUTPUT

Canonical output je samo onaj output koji:

1. odgovara output contract-u
2. prolazi validation boundary
3. ima deterministic shape
4. nema duplikate ili šum
5. prolazi canonical proof

Ako bilo koji uslov padne:

→ output nije canonical  
→ output ne može biti LOCK truth

---

## TRUTH FLOW

RAW → NORMALIZE → VALIDATE → CANONICAL → PROJECT → LOCK

---

## OWNERSHIP MAP

### Contract
Definiše canonical shape.

### Validation
Sprovodi canonical acceptance.

### Proof
Dokazuje canonical correctness.

### Projection (audit / golden / snapshot)
Koristi canonical output bez redefinisanja.

---

## FORBIDDEN

- Audit redefinisanje canonical truth
- Golden kao alternativni source of truth
- Snapshot overclaim
- Pipeline self-lock bez validation
- Legacy direktno kao canonical

---

## ALIGNMENT RULE

- runtime = canonical candidate
- validated = canonical truth
- audit = projection
- golden = expectation
- snapshot = description

Ako postoji odstupanje:

→ canonical drift

---

## FINAL PRINCIPLE

Canonical truth postoji samo ako je:

- definisan
- validiran
- dokazan
- i tek tada zaključan

---

END OF DOCUMENT
