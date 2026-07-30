# SNAPSHOT_C16_SIGNAL_QUALITY_INTENT_GOVERNANCE

## STATUS

C16 — LOCKED

## SEGMENT NAME

Signal Quality and Intent Governance

## DATE

2026-04-27

---

## PURPOSE

C16 zaključava prelaz sistema iz signal-driven ponašanja u intent-aware governance ponašanje.

Cilj faze bio je da sistem nauči razliku između:

- nejasnog emaila
- benign automated emaila
- stvarnog high-risk signala

---

## STARTING POINT

Pre C16 sistem je stabilno obrađivao realne emailove,
ali je real-world signal review pokazao dva problema:

1. Job alert emailovi su pogrešno tretirani kao security escalation.
2. Benign automated emailovi su završavali kao UNKNOWN_CATEGORY + manual_review + blocked.

---

## C16-A — REAL SIGNAL TAXONOMY REVIEW

Pregledani su realni inbox output primeri.

Zaključak:

- job alerts su sistematski izazivali CRED_IN_TEXT false positive
- newsletter/promo emailovi su završavali u UNKNOWN_CATEGORY
- sistem je bio stabilan, ali pregrub u interpretaciji intent-a

---

## C16-B0 — EMAIL INTENT LAYER DEFINITION

Definisan je Email Intent Layer.

Zaključano je:

- JOB_ALERT
- NEWSLETTER
- PROMOTIONAL
- UNKNOWN
- guardrails za no-downgrade high-risk signala

Ovaj korak nije uvodio runtime promenu.

---

## C16-B1 — JOB ALERT GUARD

U ruleEngine sloju uveden je intent-aware guard za credential signal.

Rezultat:

- job alert tracking/token noise više ne okida CRED_IN_TEXT
- eksplicitni credential signal ostaje aktivan
- security escalation za benign job alerts je uklonjen

---

## C16-C0 — MANUAL REVIEW REDUCTION FRAME

Definisan je decision frame za smanjenje nepotrebnog manual_review opterećenja.

Zaključano je pravilo:

manual review je authority preservation,
ne dumping ground za svaki low-context email.

---

## C16-C1 — FAILED / REVERTED

Pokušana je implementacija manual review reduction logike direktno u recommendation sloju.

Pokušaj je pao zbog:

- nedostatka context-a u recommendation layer-u
- nepostojećeg rawEmailText
- kršenja output contract-a
- pogrešnog sloja za override

Commit je revertovan.

Repo je vraćen u stabilno stanje.

Lekcija:

Ako sloj nema context,
ne sme da ga simulira.

---

## C16-C2 — INTENT SIGNAL INTRODUCTION

Uveden je novi signal:

INTENT_JOB_ALERT

Rezultat:

- sistem eksplicitno razlikuje job alert intent
- INTENT_JOB_ALERT se pojavljuje zajedno sa UNKNOWN_CATEGORY
- CRED_IN_TEXT nije prisutan za benign job alert test

---

## C16-C3 — POLICY-AWARE INTENT OVERRIDE

U policy applicability matcher uveden je override:

Ako postoji:

- INTENT_JOB_ALERT
- nema high-risk signala

onda:

POLICY.QUALITY.INSUFFICIENT_CONTEXT

postaje:

not_applicable

Rezultat:

- projected_constraints = []
- constraint_evaluation.status = pass
- insufficient-context policy više ne proizvodi requires_human_review constraint za benign job alert

---

## C16-C4 — INTENT-AWARE BLOCK DECISION

U index sloju promenjena je block calculation logika.

Pre:

UNKNOWN_CATEGORY → blocked=true

Posle:

UNKNOWN_CATEGORY + INTENT_JOB_ALERT + no high-risk signal → blocked=false

Rezultat lokalnog testa:

- signals = UNKNOWN_CATEGORY + INTENT_JOB_ALERT
- blocked = false
- block_reasons = []
- policy applicability = not_applicable
- projected_constraints = []
- constraint_evaluation.status = pass

---

## FINAL VERIFIED BEHAVIOR

Za benign job alert email sistem sada proizvodi:

- CRED_IN_TEXT: absent
- INTENT_JOB_ALERT: present
- UNKNOWN_CATEGORY: present
- blocked: false
- block_reasons: []
- policy insufficient context: not_applicable
- projected_constraints: []
- constraint_evaluation: pass
- recommendation: manual_review / owner

Ovo znači:

benign job alert ostaje vidljiv korisniku,
ali se više ne tretira kao opasan niti blokiran.

---

## WHAT REMAINS INTENTIONAL

manual_review i dalje ostaje za job alert email.

Ovo je namerno.

C16 nije uklonio human review,
već je uklonio pogrešan block / security reaction.

---

## GOVERNANCE RESULT

C16 uvodi prvu stabilnu liniju:

signal + intent → policy applicability → constraint → block decision

Umesto ranije:

signal → direct block

---

## WHAT WAS NOT CHANGED

C16 nije menjao:

- canonical contract
- audit shape
- output version
- security policy
- legal policy
- high-risk signal precedence
- human authority model

---

## QUALITY GATES

Faza je verifikovana kroz:

- npm run build → PASS
- npm run check:docs → PASS
- npm run golden → PASS
- npm run security → PASS
- npm run canonical → PASS

---

## EVIDENCE SUMMARY

Dokazano je:

- false positive CRED_IN_TEXT za job alerts uklonjen
- INTENT_JOB_ALERT uveden kao eksplicitan signal
- insufficient-context policy postaje not_applicable za benign job alert
- constraint layer više ne eskalira benign job alert
- block decision više nije direktno vezan za UNKNOWN_CATEGORY kada postoji benign intent
- repo vraćen iz neuspešnog patch-a i stabilizovan

---

## LOCK DECISION

C16 se zaključava kao uspešna signal quality i intent governance faza.

Faza je validna jer:

- bazirana je na real-world output analizi
- sadrži definiciju pre implementacije
- ima dokumentovan failure/revert
- ima minimalne patch-eve
- ima runtime dokaz
- svi gates prolaze
- repo je clean

---

## FINAL RESULT

Sistem sada razlikuje:

- low clarity
- benign automated intent
- high-risk signal

I prvi put ne dozvoljava da signal samostalno diktira posledicu
bez intent i governance konteksta.

END OF SNAPSHOT
