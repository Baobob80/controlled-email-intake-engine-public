# SNAPSHOT C17-C3.1 — OPTIONAL V06 OUTPUT PATH

## STATUS

C17-C3.1 — LOCKED

## PURPOSE

Uvedena je mogućnost da pipeline opcionalno vrati v0.6 output,
bez promene default canonical ponašanja.

---

## KEY DECISION

v0.5 ostaje default canonical output.

v0.6 je optional path aktiviran isključivo kroz:

use_v06: true

---

## IMPLEMENTATION

U index.ts:

- funkcija sada prihvata optional flag use_v06
- return type podržava OutputV05 | OutputV06
- v0.6 output se vraća samo ako je use_v06 eksplicitno true
- uklonjen je privremeni as any
- default path ostaje v0.5

---

## VERIFIED BEHAVIOR

Bez use_v06:

- output_version = v0.5
- audit.contract_version = v0.5
- audit_record.contract_version = v0.5
- admissibility nije prisutan u audit_record

Sa use_v06: true:

- output_version = v0.6
- audit.contract_version = v0.6
- audit_record.contract_version = v0.6
- admissibility je prisutan u audit_record

---

## WHAT WAS NOT CHANGED

- default output
- v0.5 canonical validation
- golden fixtures
- security behavior
- policy logic
- decision logic
- high-risk precedence
- human authority model

---

## QUALITY GATES

- build → PASS
- docs → PASS
- golden → PASS
- security → PASS
- canonical → PASS

---

## GOVERNANCE RESULT

Sistem sada podržava kontrolisanu evoluciju contract-a:

v0.5 = canonical truth  
v0.6 = optional explicit path

---

## FINAL PRINCIPLE

v0.6 ne postaje istina implicitno.

v0.6 postaje dostupan samo kada je eksplicitno zatražen.

---

END OF SNAPSHOT
