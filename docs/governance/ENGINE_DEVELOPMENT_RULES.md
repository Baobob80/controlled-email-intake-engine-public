# Controlled Email Intake Engine
## Engine Development Rules

This document defines supporting architectural and development rules
for the Controlled Email Intake Engine.

Its purpose is to preserve deterministic governance discipline
as the system evolves.

---

# Authority Boundary

The Source Anchor remains the primary semantic and governance authority.

The Governance Canonical Index and the applicable canonical boundary
documents define authority ordering and admissibility constraints.

This document is a supporting operational governance artifact.

It does not independently authorize:

- architecture evolution
- semantic topology modification
- runtime authority expansion
- ERA activation

If this document conflicts with a higher-authority canonical artifact,
the higher-authority artifact prevails.

---

# Core System Principle

LLM extracts  
Rules decide  
Human retains authority  

Explainability describes decisions but does not influence them.

---

# Architecture Philosophy

Architecture evolution requires verified repository evidence
and explicit authorization.

When evolution is justified, new layers may extend the system
but must never silently modify previous decision layers,
authority boundaries, or locked semantic topology.

All phases must preserve deterministic behavior.

---

# Contract Stability

Output contracts are treated as public interfaces.

Historical baseline when this document was introduced:

OutputV04

Current repository posture:

- OutputV05 compatibility remains preserved
- OutputV06 exists as an optional parallel output path
- dual validation remains version-aware

The authoritative current contract posture is determined by:

- versioned TypeScript contracts
- contract-specific validators
- locked snapshots
- verified repository evidence

This document does not independently freeze or redefine
the current runtime contract version.

Any structural contract change requires:

1. Verified evidence review
2. Explicit authorization
3. A new output version
4. Fixture and expected-output updates
5. Validator updates
6. Snapshot documentation
7. Successful completion of all applicable quality gates

---

# Deterministic Decision Core

The decision engine must remain deterministic.

Prohibited changes:

- probabilistic scoring
- LLM decision making
- hidden heuristics

Potential extensions are admissible only after verified evidence review
and explicit authorization:


- additional signals
- additional governance metadata
- additional explainability layers

---

# Explainability Doctrine

Explainability exists to **describe decisions**, not to influence them.

The `decision_trace` layer must:

- map signals to triggered rules
- reference relevant policy
- explain recommendation logic

It must never modify the final recommendation.

---

# Human Authority Doctrine

Human authority is explicit.

The `human_decision` block provides:

- review workflow
- manual override
- governance accountability

Human decision overrides AI recommendation.

---

# Phase Evolution Rules

New phases may proceed only after verified evidence review
and explicit authorization.

Every authorized phase must follow these constraints:

1. Minimal justified change
2. Additive evolution only when structurally justified
3. Deterministic engine must remain intact
4. Human authority must remain explicit
5. Explainability must remain descriptive
6. Locked semantic topology must remain preserved unless formally invalidated
7. Output contract changes require a version upgrade
8. Snapshot documentation is required for each phase

Observation, pressure, or interpretation alone does not authorize evolution.

---

# Fixture Discipline

Whenever an output contract changes, required updates include:

- fixtures
- expected outputs
- validators
- applicable contract documentation

All applicable demo, golden, documentation-integrity, and security
verification must pass before phase closure.

---

# Phase Closure Requirements

A phase is considered complete only when all applicable requirements are satisfied:

1. Explicit authorization is recorded
2. Build passes
3. Documentation integrity passes
4. Demo and golden scenarios pass
5. Security verification passes
6. Snapshot documentation is created
7. Required contract and validator updates are complete
8. Phase lock is recorded in PROJECT_PHASE_LOCK_MAP
9. Git tag is created when required by the phase discipline
10. GitHub CI passes

Phase closure does not independently authorize the next phase.

---

# Repository Development Rules

Code modifications must follow these rules:

- minimal scoped changes preferred
- full-file replacement allowed only when explicitly justified and reviewed
- ESM imports must use `.js` extension
- TypeScript types must match output contract

---

# Governance Intent

This engine is not a generic AI tool.

It is a **governance-oriented decision support system** designed to:

- assist controlled intake of sensitive communications
- surface risk signals
- preserve human authority
- provide explainable reasoning
- maintain auditable decision records
