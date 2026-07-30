# SNAPSHOT_C16B1_JOB_ALERT_GUARD

## STATUS

C16-B1 — LOCKED

## SEGMENT NAME

Job Alert Intent Guard for Credential Signal

## DATE

2026-04-23

---

## PURPOSE

C16-B1 uvodi minimalni intent-aware guard koji sprečava da job alert emailovi
generišu lažne security signale putem heurističkog CRED_IN_TEXT detektora.

Cilj nije promena arhitekture,
već povećanje signal preciznosti u realnom svetu.

---

## PROBLEM

U C15 fazi detektovan je sistematski false positive:

- LinkedIn job alert emailovi
- generišu CRED_IN_TEXT
- dovode do CRITICAL severity
- pogrešno se rutiraju kao security incident

Root cause:

- heuristika prepoznaje tracking/token-like stringove
- ne uzima u obzir kontekst emaila

---

## IMPLEMENTATION

Uvedena su tri signala:

- hasExplicitCredentialClaim
- hasHeuristicCredentialSignal
- isJobAlertIntent

---

### NOVA LOGIKA

CRED_IN_TEXT se emituje samo ako:

- postoji eksplicitni credential signal
ILI
- postoji heuristički signal I email NIJE job alert

---

### KLJUČNA LINIJA

(hasHeuristicCredentialSignal && !isJobAlertIntent)

---

## NEW FUNCTION

Dodata funkcija:

looksLikeJobAlert(text: string)

koja detektuje job alert kontekst na osnovu:

- platform signal (linkedin, jobs, careers)
- role signal (engineer, developer, AI)
- listing signal ("and more", "at", "remote")

---

## GUARANTEES

Patch garantuje:

- CRED_IN_TEXT više ne okida za job alert noise
- stvarni credential signal ostaje aktivan
- nema promene canonical discipline
- nema promene policy layer-a
- nema promene audit strukture

---

## VERIFICATION

Lokalni test:

Input:
"Agentic AI Engineer at Joveo AI"

Pre:
- CRED_IN_TEXT
- CRITICAL
- routing=security

Posle:
- UNKNOWN_CATEGORY
- MEDIUM
- routing=owner

---

## SYSTEM IMPACT

C16-B1 uvodi prvi funkcionalni intent-aware behavior:

- signal više nije apsolutan
- kontekst ima pravo veta

---

## WHAT WAS NOT CHANGED

- canonical boundary
- validation layer
- policy system
- audit model
- ingestion pipeline

---

## QUALITY GATES

Sve verifikacije uspešne:

- npm run build → PASS
- npm run check:docs → PASS
- npm run golden → PASS
- npm run security → PASS
- npm run canonical → PASS

---

## EVIDENCE

- real inbox analiza (C16-A)
- detektovan sistematski false positive
- implementiran minimal patch
- potvrđen kroz lokalni test

---

## LOCK DECISION

C16-B1 se zaključava kao uspešan precision patch
koji uvodi intent-aware kontrolu bez narušavanja sistema.

---

## FINAL RESULT

Sistem više ne reaguje na token-like šum u job alert emailovima
kao na security incident.

END OF SNAPSHOT
