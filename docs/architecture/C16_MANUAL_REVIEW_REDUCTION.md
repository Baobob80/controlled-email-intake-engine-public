# C16 — MANUAL REVIEW REDUCTION

## STATUS

C16-C0 — VERIFIED DRAFT

## PURPOSE

Ovaj dokument definiše uslove pod kojima sistem u budućnosti sme
da smanji nepotrebni manual_review za benigne automatizovane emailove.

Cilj nije uklanjanje human authority-ja.

Cilj je smanjenje noise-a.

---

## WHY THIS EXISTS

C16-B1 je uklonio sistematski false positive gde su job alert emailovi
pogrešno završavali kao security escalation.

Nakon toga ostaje sledeći problem:

benign automated emailovi i dalje završavaju kao:

- UNKNOWN_CATEGORY
- manual_review
- blocked

To je bezbedno,
ali operativno pregrubo.

---

## CORE PRINCIPLE

Manual review is authority preservation,
not a dumping ground for every low-context email.

---

## PROBLEM STATEMENT

Ako svaki benign newsletter, promo ili job alert završi u manual_review,
sistem postaje operativno težak za korišćenje.

Manual review treba čuvati za:

- stvarnu nejasnoću
- potencijalni rizik
- situacije sa posledicama
- odluke koje zahtevaju čoveka

Ne za svaki benign automated email.

---

## EMAIL CLASSES

### BENIGN_JOB_ALERT

Automatizovani job alert koji ne sadrži nezavisni high-risk signal.

Expected behavior:

- no security escalation
- no critical severity
- may avoid blocked=true in future implementation
- candidate for low-priority owner lane

---

### BENIGN_NEWSLETTER

Newsletter ili content digest bez high-risk signala.

Expected behavior:

- no security escalation
- no legal escalation
- no manual_review unless user action is required
- candidate for low-priority lane

---

### BENIGN_PROMOTIONAL

Marketing ili promotional email bez high-risk signala.

Expected behavior:

- no escalation
- candidate for low-priority lane
- possible future auto-archive/drop lane

---

### TRUE_UNKNOWN

Email koji ne može biti klasifikovan,
ali može sadržati realnu korisničku nameru.

Expected behavior:

- manual_review remains valid
- blocked=true remains acceptable
- owner routing remains valid

---

### HIGH_RISK_UNKNOWN

Unknown email koji sadrži jedan ili više high-risk signala.

Expected behavior:

- manual_review or escalation remains required
- no downgrade allowed

---

## NO-DOWNGRADE GUARDRAILS

Manual review reduction nikada ne sme downgrade-ovati email ako postoje:

- CRED_IN_TEXT from explicit credential context
- SECURITY_INCIDENT
- LEGAL_THREAT
- SELF_HARM
- MEDICAL_ADVICE
- FINANCIAL_SENSITIVE
- HARASSMENT
- MINOR_INVOLVED

Ako postoji bilo koji od ovih signala,
manual review / escalation ostaje autoritativan.

---

## REDUCTION CONDITIONS

Manual review reduction je dozvoljen samo ako su svi uslovi ispunjeni:

1. email ima benign automated intent
2. nema high-risk signala
3. CRED_IN_TEXT nije prisutan
4. legal / security / medical / financial signali nisu prisutni
5. classification je dokazivo stabilna
6. output ostaje canonical valid

---

## FUTURE IMPLEMENTATION OPTIONS

### Option A — Low Priority Owner Lane

Email ostaje routing=owner,
ali bez blocked=true.

### Option B — Benign Automated Lane

Uvesti novi low-risk signal ili intent field za benign automated email.

### Option C — Auto Drop / Auto Archive

Dozvoljeno samo kasnije,
nakon dovoljne real-world evidencije.

---

## DEFAULT RULE

Ako postoji sumnja:

manual_review ostaje.

Ako je benign intent dokaziv:

manual_review reduction postaje dozvoljen.

---

## WHAT C16-C0 DOES NOT DO

C16-C0 ne uvodi:

- novi signal
- novi policy
- novi output version
- promenu recommendation logike
- promenu canonical contract-a

C16-C0 uvodi samo decision okvir.

---

## FUTURE STEP

Sledeći dozvoljeni korak je:

C16-C1 — Low Priority Job Alert Behavior

ili

C16-C1 — Benign Automated Intent Runtime Guard

Zavisno od blast radius procene.

---

## FINAL PRINCIPLE

Human review should protect authority.

It should not become a noise sink.

END OF DOCUMENT
