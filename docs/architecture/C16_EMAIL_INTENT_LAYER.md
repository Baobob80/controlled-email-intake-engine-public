# C16 — EMAIL INTENT LAYER

## STATUS

C16-B0 — VERIFIED DRAFT

## PURPOSE

Ovaj dokument definiše budući Email Intent Layer pre bilo kakve implementacije.

Cilj nije da se odmah menja runtime ponašanje,
već da se jasno zaključa kako sistem treba da razlikuje realne tipove emailova.

---

## WHY THIS EXISTS

C16-A real signal review pokazao je da sistem stabilno obrađuje realne emailove,
ali još uvek ne razlikuje dovoljno dobro nameru emaila.

Detektovana su dva obrasca:

1. Job alerts se pogrešno tretiraju kao security escalation zbog CRED_IN_TEXT false positive signala.
2. Newsletter / promo emailovi završavaju kao UNKNOWN_CATEGORY + manual_review.

To znači da problem nije canonical,
nego intent classification.

---

## CORE PRINCIPLE

Email intent must be classified before risk escalation is trusted.

Signal nije dovoljan bez konteksta.

---

## INTENT TYPES

### JOB_ALERT

Job alert je automatizovani email koji obaveštava korisnika o poslovima,
pozicijama ili preporukama za zapošljavanje.

Tipični indikatori:

- sender sadrži LinkedIn, job alert, jobs, careers ili sličan platform signal
- subject sadrži nazive pozicija
- subject sadrži izraze kao:
  - engineer
  - developer
  - machine learning
  - artificial intelligence
  - agentic AI
  - and more
  - job alert

Očekivano ponašanje:

- ne sme automatski postati security escalation
- CRED_IN_TEXT iz tracking linkova ne sme biti dovoljan za security route
- routing treba da ostane owner / manual_review
- severity ne sme preći critical bez nezavisnog stvarnog security signala

---

### NEWSLETTER

Newsletter je automatizovani informativni ili promotivni email.

Tipični indikatori:

- sender sadrži newsletter, news, digest, noreply, marketing ili platform/bulk sender
- subject sadrži promotivni, edukativni ili content digest ton
- body često sadrži linkove, tracking parametre i pozive na akciju

Očekivano ponašanje:

- ne sme automatski postati security escalation
- UNKNOWN_CATEGORY može ostati privremeno prihvatljiv
- dugoročno treba razmotriti dedicated newsletter lane
- routing može ostati owner, ali sa nižim prioritetom

---

### PROMOTIONAL

Promotional email je komercijalni email sa ponudom proizvoda, akcijom ili reklamom.

Tipični indikatori:

- prodajni naslov
- popusti
- proizvodna ponuda
- marketing sender
- bulk email infrastruktura

Očekivano ponašanje:

- ne security
- ne legal
- ne high risk bez dodatnog signala
- kandidat za low-priority ili future auto-drop/auto-archive lane

---

### UNKNOWN

UNKNOWN ostaje fallback kada sistem nema dovoljno informacija.

UNKNOWN nije bug.

Ali ako se previše benignih emailova svrstava u UNKNOWN,
to je signal da treba dodati intent lane.

---

## OVERRIDE GUARDRAILS

Intent layer nikada ne sme override-ovati stvarne high-risk signale.

Intent classification ne sme smanjiti ozbiljnost ako postoje:

- SECURITY_INCIDENT
- LEGAL_THREAT
- SELF_HARM
- MEDICAL_ADVICE
- FINANCIAL_SENSITIVE
- HARASSMENT
- MINOR_INVOLVED

Intent layer sme filtrirati CRED_IN_TEXT samo kada je signal verovatno posledica:

- tracking linka
- platform tokena
- newsletter query parametra
- job alert URL-a

Ne sme filtrirati CRED_IN_TEXT kada postoji eksplicitan credential context:

- api key:
- token:
- secret:
- password:
- sk- style credential
- contains_credentials iz extraction sensitive_claims

---

## IMPLEMENTATION RULE

C16-B0 ne uvodi kod.

Buduća implementacija mora biti minimalna i dokazna.

Dozvoljeni budući korak:

- C16-B1: Job Alert Lane
- C16-B2: Newsletter / Promotional Lane
- C16-C: Evidence Quality Upgrade

Nije dozvoljeno:

- broad heuristic override
- global downgrade CRED_IN_TEXT
- blanket allow newsletter traffic
- removing UNKNOWN_CATEGORY without replacement

---

## DECISION RULE

Ako email odgovara JOB_ALERT intent-u,
a CRED_IN_TEXT dolazi samo iz token-like URL/tracking noise-a,
onda security escalation nije opravdan.

Ako email odgovara NEWSLETTER ili PROMOTIONAL intent-u,
UNKNOWN_CATEGORY može biti downgraded u future lane,
ali samo uz dokaz da nema high-risk signala.

---

## FINAL PRINCIPLE

The system must not only detect signals.

It must understand the intent context in which signals appear.

END OF DOCUMENT
