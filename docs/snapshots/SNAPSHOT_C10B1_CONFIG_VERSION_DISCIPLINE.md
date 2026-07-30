# SNAPSHOT C10-B1 — CONFIG VERSION DISCIPLINE

STATUS
C10-B1 COMPLETE

CILJ
Uvedena validacija formata config_version kao obavezan semver (X.Y.Z),
bez promene audit contract-a i bez promene runtime decision logike.

ŠTA JE URAĐENO
- dodat SEMVER_REGEX u config.validator.ts
- uvedena validacija config_version formata
- sistem sada fail-uje ako config_version nije validan semver

ŠTA SE NIJE MENJALO
- audit_record shape
- config_provenance struktura
- runtime pipeline ponašanje
- golden snapshot-i
- policy i constraint logika

NOVA VREDNOST
config_version više nije slobodan string već validiran identitet konfiguracije,
što sprečava silent drift i nevalidne konfiguracione oznake.

PRIMER VALIDACIJE
- "1.0.0" ✅
- "1.0" ❌
- "v1" ❌
- "1.0.0-beta" ❌

VERIFIKACIJA
- npm run build PASS
- npm run golden PASS

ARTEFAKTI
- src/config/config.validator.ts
- docs/snapshots/SNAPSHOT_C10B1_CONFIG_VERSION_DISCIPLINE.md

INVARIJANTE OSTAJU NETAKNUTE
- selectedVersion / evaluatedVersions / reason
- hits / precedence / winning_outcome
- governance_trace.rule_source / effective_priority
- audit_record contract_version + config provenance

SLEDEĆI KORAK
C10-B2 — config lifecycle discipline
ili
C10-C1 — security redaction layer

KRAJ SNAPSHOTA
