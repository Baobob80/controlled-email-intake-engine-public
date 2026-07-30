# SNAPSHOT — C9-C.2 OVERRIDE GOVERNANCE CONTROL

STATUS:
C9-C.2 COMPLETE

---

SUMMARY

Config now controls whether policy-level governance override is allowed or disabled.

---

CHANGES

- Added governance.override_mode to config schema
- Added validator support for override_mode
- Added governance bridge for override mode
- Updated resolveEffectiveRules to respect config-controlled override behavior

---

VERIFIED

- build PASS
- demo PASS
- config provenance still active
- with override_mode=disable, rule_source becomes global_default
- effective_priority follows config-defined governance priority
- deterministic behavior preserved

---

INVARIANTS PRESERVED

- No architectural redesign
- No silent contract drift
- Policy override remains available when explicitly allowed
- Global config can now govern override authority

---

SYSTEM STATE

Governance control hierarchy is now explicit:

1. config override_mode
2. policy override priority (if allowed)
3. global config priority
4. hard fallback

---

NEXT

C9 lock / prepare entry into C9-D constraint externalization
