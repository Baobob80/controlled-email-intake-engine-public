# C14 — CANONICAL DECOUPLING DECISION

## STATUS

C14-A — VERIFIED DRAFT

Ovaj dokument ne uvodi runtime promenu.

Njegova svrha je da definiše kako sistem treba da odluči
da li canonical truth ostaje vezan za audit_record
ili treba da bude izdvojen u poseban canonical sloj.

---

## WHY C14 EXISTS

C13-C je potvrdio sledeće:

- canonical truth je trenutno vezan za audit_record
- svi glavni slojevi sistema su trenutno poravnati
- nije detektovan canonical drift
- coupling postoji, ali je stabilan

To znači da sledeći korak nije refactor by instinct.

Sledeći korak mora biti formalna odluka:

## keep coupled  
ili  
## decouple later

---

## CURRENT STATE

Trenutno važi:

- validation acceptance koristi audit_record shape
- canonical proof koristi isti kriterijum
- golden koristi isti canonical izlaz
- pipeline ne zaključava truth pre validation boundary-ja
- audit_record funkcioniše kao centralni canonical anchor

To je operativno stabilno stanje.

---

## DECISION QUESTION

Ključno pitanje C14 glasi:

Da li canonical truth treba da ostane vezan za audit_record
kao centralni anchor sistema,

ili canonical truth treba izdvojiti
u poseban, audit-independent canonical layer?

---

## OPTION A — KEEP COUPLED

Canonical truth ostaje vezan za audit_record.

### Advantages
- minimal change
- nema refactora
- nema promene proof logike
- nema promene golden discipline
- nema novog canonical objekta
- trenutni sistem ostaje stabilan

### Risks
- audit shape i canonical truth ostaju couplingovani
- promena audit strukture može indirektno uticati na canonical truth
- ownership granica ostaje manje čista
- future audit evolution nosi veći governance oprez

### When this option is justified
Ova opcija je opravdana ako:

- nema runtime problema
- nema drift-a
- audit shape ostaje stabilan
- refactor bi bio veći od dobitka

---

## OPTION B — DECOUPLE

Canonical truth se izdvaja iz audit layer-a
u poseban canonical anchor.

Audit tada postaje projection layer nad canonical truth-om.

### Advantages
- čistija ownership granica
- audit više ne učestvuje u canonical definition
- future audit evolution nosi manji rizik za truth layer
- canonical truth postaje eksplicitniji i prenosiviji

### Risks
- veći blast radius
- potreban refactor validation boundary-ja
- potreban refactor proof logike
- potreban pregled golden discipline
- moguć rizik od privremenog truth drift-a tokom tranzicije

### When this option is justified
Ova opcija je opravdana ako:

- coupling počne da ograničava razvoj
- audit layer mora da evoluira nezavisno
- canonical ownership treba postati zasebna arhitektonska osovina
- dokaz pokaže da future changes nose previsok coupling risk

---

## DECISION CRITERIA

C14 odluka mora se zasnivati na sledećim kriterijumima:

1. truth stability
2. blast radius
3. drift risk
4. maintenance burden
5. clarity of ownership
6. proof preservation
7. golden alignment cost

Nijedan kriterijum sam po sebi nije dovoljan.

---

## DEFAULT GOVERNANCE RULE

Ako nema dokazanog problema,
sistem ne sme da refaktoriše canonical anchor
samo zato što postoji elegantnija arhitektura.

Dakle:

## default = keep coupled  
dok dokaz ne opravda decoupling

---

## WHAT C14-A DOES NOT DO

C14-A ne uvodi:

- novi canonical module
- novu output verziju
- promenu validatora
- promenu audit builder-a
- promenu golden logike
- promenu proof CLI-ja

C14-A uvodi samo:

- decision framing
- option locking
- criteria locking
- governance rule for future refactor decision

---

## EXPECTED NEXT STEPS

Posle C14-A sledeći korak treba da bude:

## C14-B — Impact Inspection

Taj korak treba da proveri:

- koliko fajlova bi moralo da se menja
- koji slojevi bi bili pogođeni
- da li je decoupling mali ili veliki blast radius
- da li postoji bezbedna minimalna tranzicija

Tek posle toga dozvoljen je:

## C14-C — Decision Lock

---

## FINAL PRINCIPLE

Architectural decoupling is not a reward for elegance.

Architectural decoupling is justified only when evidence outweighs stability.

---

END OF DOCUMENT
