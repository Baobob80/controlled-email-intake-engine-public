# SNAPSHOT C10-D2 — MINIMAL CI

STATUS
C10-D2 COMPLETE

CILJ
Uveden je minimalni CI workflow koji automatski proverava osnovne quality gate-ove
na nivou repoa, bez dodatnih dependency-ja i bez širenja scope-a van zaključanih
governance/process/security disciplina.

ŠTA JE URAĐENO
- dodat GitHub Actions workflow:
  - .github/workflows/ci.yml
- workflow pokreće:
  - npm ci
  - npm run build
  - npm run check:docs
  - npm run golden
  - npm run security

ŠTA SE NIJE MENJALO
- runtime engine
- audit contract
- config lifecycle logika
- security logika
- local pre-commit hook setup

VERIFIKACIJA
Lokalna sanity provera CI koraka:
- npm run build PASS
- npm run check:docs PASS
- npm run golden PASS
- npm run security PASS

ARTEFAKTI
- .github/workflows/ci.yml
- docs/snapshots/SNAPSHOT_C10D2_MINIMAL_CI.md

INVARIJANTE OSTAJU NETAKNUTE
- selectedVersion / evaluatedVersions / reason
- hits / precedence / winning_outcome
- governance_trace.rule_source / effective_priority
- audit_record contract_version + config provenance

NAPOMENA
Ovo je minimalni CI v1. Ne uvodi lint, matrix build, release pipeline
niti deployment logiku.

SLEDEĆI KORAK
C10-D3 — CI proširenje / status hardening
ili
C11 planning / handover discipline za sledeći ciklus

KRAJ SNAPSHOTA
