# SNAPSHOT C10-D1.2 — PRE-COMMIT DOC HOOK

STATUS
C10-D1.2 COMPLETE

CILJ
Uveden je lokalni pre-commit hook koji automatski pokreće doc integrity check
pre svakog commit-a, kako bi snapshot/handover korupcija bila zaustavljena
pre ulaska u git istoriju.

ŠTA JE URAĐENO
- dodat .githooks/pre-commit
- dodat npm script: "hooks:install"
- uveden git hooksPath setup na .githooks
- pre-commit hook pokreće:
  - npm run check:docs

ŠTA SE NIJE MENJALO
- runtime engine
- audit contract
- golden logic
- security logic
- config lifecycle logic

VERIFIKACIJA
- npm run build PASS
- npm run check:docs PASS
- .githooks/pre-commit PASS
- git config --get core.hooksPath = .githooks

ARTEFAKTI
- .githooks/pre-commit
- package.json
- docs/snapshots/SNAPSHOT_C10D1_2_PRECOMMIT_DOC_HOOK.md

INVARIJANTE OSTAJU NETAKNUTE
- selectedVersion / evaluatedVersions / reason
- hits / precedence / winning_outcome
- governance_trace.rule_source / effective_priority
- audit_record contract_version + config provenance

NAPOMENA
Ovo je lokalni repository-level hook setup bez Husky-ja i bez dodatnih dependency-ja.

SLEDEĆI KORAK
C10-C2.2 — negative security fixtures
ili
C10-D2 — minimal CI (build + doc check + golden/security po izboru)

KRAJ SNAPSHOTA
