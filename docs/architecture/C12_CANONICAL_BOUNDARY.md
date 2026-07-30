# C12 — CANONICAL BOUNDARY SPEC

## STATUS
C12-0 — DEFINITION (NOT LOCKED)

---

## PURPOSE

Ovaj dokument definiše **canonical boundary** u sistemu.

Cilj:

→ jasno razdvajanje između RAW output-a i SYSTEM TRUTH  
→ sprečavanje zaključavanja nekanonizovanog stanja  
→ zaštita golden / snapshot / audit sloja od šuma  

---

## CORE RULE

**Ni jedan podatak ne sme biti zaključan ako nije canonical.**

Canonical znači:

- validiran  
- normalizovan  
- bez duplikata  
- deterministic shape  

---

## DEFINITIONS

### RAW OUTPUT

Podaci generisani ili prikupljeni iz sistema pre canonical obrade.

Primeri:

- ingestion input  
- LLM extraction rezultat  
- intermediate pipeline state  

RAW output može biti:

- nevalidiran  
- nedeterminističan  
- dupliran  
- noisy  

---

### CANONICAL OUTPUT

Podaci koji su prošli:

→ normalization  
→ validation  
→ deduplication  

i imaju:

- stabilnu strukturu  
- deterministički oblik  
- proverenu validnost  

---

### SYSTEM TRUTH

**SYSTEM TRUTH = CANONICAL OUTPUT**

Samo canonical output može:

- ući u golden  
- biti snapshot-ovan  
- biti LOCKED  
- biti tretiran kao audit truth  

---

## OWNERSHIP RULE

### Runtime sloj

- proizvodi RAW output  
- NE SME zaključavati stanje  

---

### Canonical Boundary

- transformiše RAW → CANONICAL  
- vrši normalization + validation  
- jedini dozvoljeni prelaz ka SYSTEM TRUTH  

---

### Persistence slojevi

- golden  
- snapshot  
- audit  

SMEJU koristiti SAMO canonical output  

---

## PERSISTENCE RULE

RAW output:

- može postojati privremeno  
- koristi se za obradu i dijagnostiku  

NE SME:

- biti zaključan  
- biti golden baseline  
- biti snapshot state  

---

## FORBIDDEN PATHS

Zabranjeni tokovi:

- RAW → GOLDEN  
- RAW → SNAPSHOT LOCK  
- RAW → AUDIT (kao final truth)  
- RAW → SYSTEM TRUTH bez validation  

---

## GATE IMPLICATION

LOCK je dozvoljen SAMO ako:

RAW → NORMALIZE → VALIDATE → CANONICAL

Svaki prekid ovog toka:

→ LOCK FORBIDDEN  

---

## RELATION TO EXISTING SYSTEM

Sistem već poseduje parcijalne canonical funkcije:

- identity normalization (canonical_sender)  
- ingestion normalization  
- message ledger normalization  
- golden normalization helpers  

Ovaj dokument NE uvodi novu logiku.

Ovaj dokument:

→ centralizuje canonical pravilo  
→ definiše granicu sistema  

---

## IMPLEMENTATION NOTE (NEXT STEP)

Ovaj dokument NE uvodi kod.

Sledeći korak (C12-1):

→ minimal canonical enforcement funkcija  

Primer:

- reject non-canonical input  
- accept canonical input  

---

## INVARIANT PROTECTION

Canonical boundary NE SME menjati:

- selectedVersion  
- evaluatedVersions  
- reason  
- hits / precedence / winning_outcome  
- governance_trace  
- audit_record.contract_version  

---

## FAILURE RULE

Ako canonicalization nije moguće:

→ sistem ulazi u FAIL stanje  
→ nema fallback na RAW  

---

## FINAL PRINCIPLE

System ne upravlja samo ponašanjem.

System upravlja onim što sme postati ISTINA.

---

END OF DOCUMENT
