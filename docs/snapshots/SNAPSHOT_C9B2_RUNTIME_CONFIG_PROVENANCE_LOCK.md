# SNAPSHOT — C9-B.2 RUNTIME CONFIG PROVENANCE LOCK

STATUS:
C9-B.2 COMPLETE (LOCKED)

---

SUMMARY

Runtime now loads external config in safe mode for audit provenance only.
The system records config_version and config_hash in the audit record
without changing decision authority or governance behavior.

---

CHANGES

- Added runtime-safe config loading via process.cwd()
- Added config fingerprint hashing
- Injected config_provenance into audit_record
- Preserved existing decision logic
- Preserved governance_trace and version_trace behavior

---

VERIFIED

- npm run build → PASS
- npm run demo → PASS
- audit_record now includes:
  - config_version
  - config_hash
- governance_trace unchanged
- version selection behavior unchanged
- repo cleaned from accidental .bak tracked artifacts
- .gitignore updated to ignore *.bak

---

SYSTEM STATE

C9-A:
- config schema
- config validator
- config loader
- passive config layer

C9-B.1:
- audit provenance hook

C9-B.2:
- runtime config provenance active
- config visible in audit
- config still NOT decision-authoritative

---

INVARIANTS PRESERVED

- LLM extracts → system decides → human retains final authority
- No architectural redesign
- No silent contract drift
- No governance rule change beyond provenance visibility
- Backward-compatible audit extension

---

KNOWN LIMITATION

Current default config loading is rooted in development/runtime repository path
(process.cwd() + src/config/default.config.json).
This is acceptable for current Codespaces/dev discipline,
but may require hardening in a later external-runtime packaging phase.

---

NEXT

C9-C — externalize global governance priority selection
(scope: only default version selection priority, with strict fallback,
without changing policy_override behavior)
