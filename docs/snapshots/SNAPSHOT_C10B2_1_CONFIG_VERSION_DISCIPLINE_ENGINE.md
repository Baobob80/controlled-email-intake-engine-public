# SNAPSHOT C10-B2.1 — CONFIG VERSION DISCIPLINE ENGINE

STATUS
C10-B2.1 COMPLETE

CILJ
Uveden je mehanizam za klasifikaciju potrebnog config_version bump-a
na osnovu razlike između dve konfiguracije, bez promene runtime ponašanja
i bez uvođenja enforcement-a u load path.

ŠTA JE URAĐENO
- dodat fajl src/config/config.version-discipline.ts
- uveden semver parser i comparator
- uvedena klasifikacija bump-a:
  - none
  - patch
  - minor
  - major
- uvedena evaluacija razlika između:
  - governance
  - policies
  - constraints
  - constraint_definitions
  - versioned_constraint_definitions

PRAVILA (v1)
- governance promene → major
- override_mode promene → major
- izmene postojećih definicija → major
- dodavanje novih entiteta → minor
- bez promena → none

ŠTA SE NIJE MENJALO
- config.validator.ts
- config.loader.ts
- audit contract
- runtime decision logika
- golden snapshots

NOVA VREDNOST
Sistem sada može da odredi koji nivo verzije je potreban za datu promenu config-a,
što predstavlja osnovu za budući enforcement i CI kontrolu.

VERIFIKACIJA
- npm run build PASS

ARTEFAKTI
- src/config/config.version-discipline.ts
- docs/snapshots/SNAPSHOT_C10B2_1_CONFIG_VERSION_DISCIPLINE_ENGINE.md

INVARIJANTE OSTAJU NETAKNUTE
- selectedVersion / evaluatedVersions / reason
- hits / precedence / winning_outcome
- governance_trace.rule_source / effective_priority
- audit_record contract_version + config provenance

NAPOMENA
Ovo je v1 discipline engine bez enforcement-a.
Ne vrši validaciju protiv prethodne verzije u runtime-u.

SLEDEĆI KORAK
C10-B2.2 — enforcement sloj (version vs diff)
ili
C10-C2 — proširenje redaction i security coverage

KRAJ SNAPSHOTA
