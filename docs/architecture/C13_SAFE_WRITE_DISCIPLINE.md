# C13 — SAFE WRITE DISCIPLINE

## STATUS

C13-B — VERIFIED DRAFT

Ovaj dokument ne uvodi novu runtime arhitekturu.

Njegova svrha je da zaključa bezbedan i dokaziv način pisanja
kritičnih fajlova u projektu.

---

## WHY THIS SEGMENT EXISTS

Tokom C13-A izvršenja dogodili su se realni partial write / truncation incidenti
tokom upisa architecture i snapshot dokumenata.

Incident nije bio teorijski.

Bio je potvrđen u realnom radu.

To znači da sistem ima operational governance gap:

- truth discipline postoji
- ali write discipline nije bila dovoljno eksplicitno zaključana

C13-B uvodi write governance kao obaveznu izvršnu disciplinu.

---

## CORE PRINCIPLE

No write is trusted without inspection.

Write success poruka nije dokaz.

Real file content je dokaz.

---

## SAFE WRITE RULE

Svaki kritični write mora proći sledeći tok:

1. write
2. inspect real file content
3. verify completeness
4. run relevant gate
5. review diff
6. tek onda commit

Ako bilo koji korak padne:

→ write nije trusted  
→ commit nije dozvoljen

---

## WHAT COUNTS AS CRITICAL WRITE

Critical write uključuje:

- snapshot dokumente
- architecture dokumente
- governance dokumente
- source anchor
- contract dokumente
- validation / audit / canonical kod
- fixture expected truth fajlove
- golden relevant fajlove

Za kritične write operacije inspection je obavezan.

---

## APPROVED WRITE METHODS

Dozvoljeni metodi, po prioritetu:

### 1. Minimal patch
Najpoželjniji metod kada je moguć.

### 2. Python-based file write
Dozvoljen kada je sadržaj jasan i kontrolisan,
ali samo uz obavezan post-write inspection.

### 3. Full-file rewrite
Dozvoljen samo kada je potreban,
uz obavezan inspection i diff review.

---

## DISCOURAGED OR HIGH-RISK METHODS

Sledeći obrasci nose povećan rizik i ne smeju se tretirati kao trusted sami po sebi:

- large raw heredoc writes bez verifikacije
- inline write obrasci koji mogu sakriti truncation
- bilo koji write metod gde tool output kaže success,
  ali real file nije pregledan

Success message nije governance proof.

---

## REQUIRED POST-WRITE INSPECTION

Posle svakog critical write-a obavezno je bar jedno od sledećeg:

- cat <file>
- sed -n '1,260p' <file>
- nl -ba <file> kada je potrebna line-level verifikacija

Inspection mora proveriti:

- da nema injected noise
- da nema truncation
- da nema prekinutih linija
- da završetak dokumenta postoji kada je očekivan
- da sadržaj odgovara nameri izmene

---

## REQUIRED FAILURE INTERPRETATION

Ako se pojavi bilo koji od sledećih signala:

- čudan fragment u fajlu
- partial sentence
- prekinut marker
- neočekivan string
- tool success uz sumnjiv sadržaj

to se tretira kao:

## write integrity failure

Ne kao sitna anomalija.

Ne kao kozmetički problem.

Nego kao signal za recovery mode.

---

## RECOVERY MODE FOR WRITE FAILURES

Kod write integrity failure incidenta obavezno je:

1. stop commit flow
2. isolate file
3. clean rewrite or minimal repair
4. inspect real file again
5. rerun relevant verification gate
6. review diff
7. tek onda commit/push

Ako incident nije zatvoren,
segment ne može biti LOCKED.

---

## COMMIT RULE

Commit nije dozvoljen za critical write ako nisu ispunjeni svi uslovi:

- write izvršen
- real file inspected
- sadržaj kompletan
- relevant gate passed
- diff reviewed

Bez toga:

→ no trust  
→ no commit  
→ no lock

---

## SNAPSHOT RULE

Snapshot dokument nije validan samo zato što postoji.

Snapshot je validan tek kada je:

- upisan
- pregledan
- doc gate potvrđen
- commitovan
- pushovan
- clean state potvrđen

---

## GOVERNANCE INTERPRETATION

Safe write discipline je deo šireg governance modela.

Razlog:

Sistem ne upravlja samo time šta je istina.

Sistem mora upravljati i time kako artifact koji nosi istinu
nastaje, biva pregledan i biva zaključan.

---

## WHAT C13-B DOES NOT DO

C13-B ne uvodi:

- novi CLI alat
- semantic doc parser
- runtime write validator
- automatic anti-truncation detector

C13-B uvodi samo:

- execution discipline
- inspection requirement
- commit gating interpretation
- failure recovery rule

---

## FUTURE SIGNAL

Ako se write incidenti nastave i posle C13-B discipline,
tek tada je opravdano razmatrati:

- dedicated write verifier
- semantic doc completeness checker
- stricter document integrity automation

Do tada:

discipline first  
automation second

---

## FINAL PRINCIPLE

A file is not trusted because it was written.

A file is trusted only after it was inspected.

---

END OF DOCUMENT
