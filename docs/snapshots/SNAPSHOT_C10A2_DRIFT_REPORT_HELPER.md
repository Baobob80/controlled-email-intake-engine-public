# SNAPSHOT C10-A2 — DRIFT REPORT HELPER

STATUS
C10-A2 COMPLETE

CILJ
Unapređen je golden verification CLI tako da pri mismatch-u daje precizan drift report
po putanji polja, bez promene golden contract-a i bez promene runtime decision logike.

ŠTA JE URAĐENO
- unapređen src/cli/runGolden.ts
- dodat rekurzivni diff za object/array/value poređenje
- uveden path-based drift output za golden mismatch situacije

ŠTA SE NIJE MENJALO
- golden snapshot shape
- fixtures/expected/golden/*
- package.json
- runtime engine ponašanje
- audit contract
- config provenance shape

NOVA VREDNOST
Kada golden verifikacija padne, sistem sada prijavljuje tačno polje koje je driftovalo,
umesto generičke poruke o mismatch-u.

Primeri tipa izlaza:
- constraint_evaluation.version_trace[0].selectedVersion mismatch
- constraint_evaluation.hits[1].reasonCode mismatch
- audit.config_provenance.config_hash mismatch

RAZLOG ZA OVU PROMENU
C10-A1 je uveo baseline zaštitu, ali bez preciznog drift report-a debugging je i dalje
zahtevao ručno poređenje JSON izlaza. C10-A2 uvodi dijagnostičku vidljivost bez širenja
opsega i bez diranja zaključanih invarianti.

VERIFIKACIJA
- npm run build PASS
- npm run golden PASS

ARTEFAKTI
- src/cli/runGolden.ts
- docs/snapshots/SNAPSHOT_C10A2_DRIFT_REPORT_HELPER.md

INVARIJANTE OSTAJU NETAKNUTE
- selectedVersion / evaluatedVersions / reason
- hits / precedence / winning_outcome
- governance_trace.rule_source / effective_priority
- audit_record contract_version + config provenance

SLEDEĆI KORAK
C10-B1 — config version discipline
ili
C10-C1 — security redaction layer

KRAJ SNAPSHOTA
