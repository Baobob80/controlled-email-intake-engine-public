# SNAPSHOT — C9-D1 CONSTRAINT DEFINITIONS EXTERNALIZED

STATUS:
C9-D1 COMPLETE (LOCKED)

---

SUMMARY

Plain constraint definitions are now externalized into config while preserving
existing runtime behavior and fallback compatibility.

---

CHANGES

- Added constraint_definitions to config schema
- Added validator support for plain constraint definitions
- Added config bridge for constraint definitions
- Updated constraint definition builder to read from config first

---

VERIFIED

- npm run build → PASS
- npm run demo → PASS
- constraint_definitions now sourced from config
- no change in hits
- no change in outcome behavior
- no change in version_trace
- no change in governance_trace
- fallback behavior preserved

---

INVARIANTS PRESERVED

- No change to version selection logic
- No change to governance control logic
- No change to precedence logic
- No contract drift

---

SYSTEM STATE

Config now owns plain constraint definition truth.
Versioned constraint truth remains in code.

---

NEXT

C9-D2 — versioned constraint definitions externalization
