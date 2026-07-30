# SNAPSHOT_C6D3_REPLAY_DISCIPLINE
Version: v1.1
Status: VERIFIED
Phase: C6-D3
System: Controlled Email Intake Engine
Mode: Governance-first / Deterministic / Minimal patch
Date: 2026-03-20

---

## 1. PURPOSE

Ovaj snapshot dokumentuje verifikovano stanje C6-D3 faze nakon uspešno potvrđene replay discipline za duplicate intake unutar jednog inbox run-a.

Cilj dokumenta je da:

- potvrdi šta je uvedeno u C6-D3
- zabeleži da je ponašanje sada runtime dokazano
- očuva razliku između privremenog verifikacionog patch-a i finalnog koda
- zatvori C6-D3 kao verifikovan korak u ingestion stabilization workstream-u

Ovo je verified snapshot.

---

## 2. PHASE STATUS

Trenutno stanje:

- C1–C5 = LOCKED
- C6-B = VERIFIED
- C6-C = LOCKED
- C6-D1 = IMPLEMENTED
- C6-D2 = VERIFIED
- C6-D3 = VERIFIED

To znači da C6-D workstream sada ima verifikovan:
- gate skeleton
- basic filtering
- replay discipline unutar jednog run-a

---

## 3. WHY C6-D3 WAS INTRODUCED

Tokom real ingestion rada uočena je potreba da sistem uvede osnovnu replay disciplinu.

Problem koji je registrovan:

- isti ili ranije viđen intake može ponovo ulaziti u processing tok
- sistem nije imao formalnu replay guard disciplinu
- intake kontrola je do C6-D2 bila fokusirana na kvalitet i oblik inputa, ne na ponavljanje unutar run-a

C6-D3 je uveden kao minimalni prvi korak ka replay kontroli.

---

## 4. WHAT C6-D3 INTRODUCED

C6-D3 je uveo sledeće:

- per-run in-memory UID tracking
- replay awareness unutar `runInbox.ts`
- novi ingestion-level technical signal:
  - `DUPLICATE_IN_RUN`
- stvarnu upotrebu `defer` odluke na intake nivou

To znači da sistem sada ume da kaže:

> Ovaj email je već obrađen u okviru istog run-a i ne treba da prođe ponovo.

---

## 5. ARCHITECTURAL DECISION

Ključna arhitektonska odluka u C6-D3:

Replay disciplina nije uvedena u `ingestionStabilizer.ts`.

Replay disciplina je uvedena u `runInbox.ts`.

Razlog:

- `ingestionStabilizer.ts` mora ostati stateless
- replay kontrola pripada runtime execution sloju
- time se čuva razdvajanje između:
  - stateless intake evaluation
  - stateful run-level flow control

Ova podela odgovornosti ostaje zaključana i ispravna.

---

## 6. WHAT WAS IMPLEMENTED IN CODE

Uvedeno ponašanje:

- `processedUIDs = new Set<number>()`
- pre obrade svakog emaila proverava se da li je UID već obrađen u istom run-u
- ako jeste:
  - email dobija `defer`
  - signal `DUPLICATE_IN_RUN`
  - email se ne pušta ponovo u engine
- ako nije:
  - obrada nastavlja normalno
  - UID se upisuje u run-level memoriju nakon uspešnog processing toka

Ovaj pristup je uveden kao minimal patch bez menjanja IMAP stanja.

---

## 7. WHAT C6-D3 DOES NOT DO

C6-D3 trenutno NE radi sledeće:

- ne čuva replay state između različitih run-ova
- ne koristi persistent storage
- ne markira email kao `seen`
- ne menja mailbox stanje
- ne uvodi dedupe između dana ili sesija
- ne uvodi sender-level throttling
- ne uvodi batch-level rate limiting
- ne uvodi queue sistem

Dakle:

C6-D3 je verifikovan skeleton replay discipline, ne kompletna replay strategija.

---

## 8. VERIFICATION RESULT

C6-D3 je prvo bio uveden kao implemented-only korak.

Zatim je sprovedena kontrolisana verifikacija putem privremenog, necommitovanog test patch-a u `runInbox.ts`, sa ciljem da se namerno izazove duplicate-in-run ponašanje bez menjanja IMAP stanja i bez menjanja engine logike.

Tokom verifikacije potvrđeno je sledeće runtime ponašanje:

- `ingestion_defer`
- `signals=DUPLICATE_IN_RUN`

To znači da je replay disciplina stvarno dokazala operativno ponašanje.

Nakon verifikacije:
- privremeni test patch je uklonjen
- finalni kod je vraćen u čisto stanje
- runtime sposobnost ostaje potvrđena

Zato je konačni status:

**VERIFIED**

---

## 9. WHY THIS VERIFICATION MATTERS

U governance-first sistemu implementacija nije isto što i dokaz ponašanja.

C6-D3 je prošao oba koraka:

1. implementaciju
2. kontrolisanu verifikaciju

To znači da sistem zadržava poštenu i auditabilnu podelu između:
- onoga što je napisano
- onoga što je stvarno dokazano

Ova disciplina je ključna za dalje ingestion i platform slojeve.

---

## 10. WHAT REMAINS UNCHANGED

C6-D3 ne menja:

- core principle:
  - LLM extracts
  - Rules decide
  - Human controls
- policy authority slojeve
- risk classification logiku
- explainability sloj
- output contract glavnog engine-a
- IMAP mailbox stanje

Takođe:

C6-D3 ne uvodi semantičku procenu duplikata.

On radi samo UID-based replay awareness unutar jednog run-a.

---

## 11. CURRENT MEANING OF C6-D

Sa C6-D1, D2 i D3 zajedno, ingestion stabilization sloj sada poseduje:

- ulazni gate
- osnovni technical filtering
- replay discipline unutar jednog execution toka

To znači da engine više nije samo “iza mailbox-a”.

Engine sada stoji iza kontrolisanog intake sloja.

Ovo je važna strukturna promena sistema.

---

## 12. NEXT NATURAL STEP

Sledeći prirodan kandidat nije nova semantika.

Sledeći prirodan kandidat je:

**C6-D4 — Rate / Flow Discipline**

Mogući fokus:

- batch limiting kao ingestion-level signal
- sender concentration guard
- kontrolisan defer za overload situacije
- flow protection bez mešanja sa policy logikom

To treba raditi kao minimal patch, iznad već verifikovanog D1–D3 sloja.

---

## 13. FINAL STATUS STATEMENT

Ovim snapshot-om se potvrđuje:

- C6-D3 replay disciplina je uvedena u kod
- arhitektonska granica između stateless i run-level logike je očuvana
- nema side-effect promene mailbox stanja
- `DUPLICATE_IN_RUN` i `defer` ponašanje su runtime potvrđeni
- privremeni verifikacioni patch je uklonjen
- finalni kod ostaje čist

Status:

**C6-D3 VERIFIED**

---
