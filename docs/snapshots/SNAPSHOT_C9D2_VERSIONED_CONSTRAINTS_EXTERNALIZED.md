# SNAPSHOT — C9-D2 VERSIONED CONSTRAINTS EXTERNALIZED

STATUS:
C9-D2 COMPLETE (LOCKED)

---

SUMMARY

Versioned constraint definitions are now externalized into config while preserving
existing runtime selection behavior and fallback compatibility.

---

CHANGES

- Added versioned_constraint_definitions to config schema
- Added validator support for versioned constraint definitions
- Added config bridge for versioned constraint definitions
- Updated versioned constraint builder to read from config first

---

VERIFIED

- npm run build → PASS
- npm run demo → PASS
- versioned_constraint_definitions now sourced from config
- no change in selectedVersion
- no change in evaluatedVersions
- no change in version selection reason
- no change in governance_trace
- no change in hits
- fallback behavior preserved

---

INVARIANTS PRESERVED

- No change to version selection algorithm
- No change to governance control logic
- No change to projector behavior
- No contract drift

---

SYSTEM STATE

Config now owns both:
- plain constraint definitions (C9-D1)
- versioned constraint definitions (C9-D2)

Execution logic remains in code.

---

IMPLICATION

System has transitioned from code-defined constraints to config-defined constraints.

---

NEXT

C9-D3 — binding and integrity hardening
