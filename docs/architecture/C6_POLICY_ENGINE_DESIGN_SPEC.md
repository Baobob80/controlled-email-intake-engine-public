# C6 Policy Engine Design Spec

Project: Controlled Email Intake Engine  
Phase: C6-A Policy Registry Foundation  
Status: DRAFT IMPLEMENTATION SPEC  
Contract posture: Output v0.5 compatibility mode

---

## 1. Purpose

This document defines the architecture for **C6-A Policy Registry Foundation**.

C6 introduces a new architectural layer:

**Policy Engine**  
A deterministic policy-context layer that manages versioned policy objects, resolves policy relevance against intake state, and enriches governance reasoning without becoming decision authority.

C6-A is the first controlled sub-phase of C6.

Its purpose is **not** to change decision behavior.

Its purpose is to replace scattered/static policy reference structures with a centralized and versioned policy registry while preserving external behavior.

---

## 2. Governance principle

The project remains governed by the following responsibility split:

- LLM extracts
- Rules decide
- Human retains authority

Policy artifacts do not become decision authority.

Policy artifacts may:

- describe governance context
- constrain handling expectations
- provide references
- support reasoning structure

Policy artifacts may NOT:

- make final decisions
- override risk signals
- change severity
- replace rule logic
- execute actions
- bypass human review

---

## 3. C6-A phase goal

C6-A introduces the **registry foundation** for policy management.

The goal is to establish:

- PolicyObject schema
- PolicyRegistry
- Policy loader
- Policy registry validation
- Legacy-compatible policy reference adapter

The end result of C6-A must be:

> existing policy references are produced from a centralized, validated, versioned policy registry, while external system behavior remains compatible with Output v0.5.

---

## 4. Non-goals

C6-A does NOT introduce:

- policy evaluation logic
- applicability scoring
- ranking
- confidence logic
- rule overrides
- routing changes
- human decision changes
- audit authority changes

Those concerns belong either to existing locked layers or to future C6-B work.

---

## 5. Architectural constraints

C6-A must follow these constraints:

1. Architecture evolves additively.
2. Locked phases C1-C5 remain behaviorally stable.
3. Output remains compatible with v0.5.
4. Existing downstream modules must continue to function.
5. Policy registry must be deterministic.
6. Validation failures must fail fast.
7. No hidden rule engine may emerge inside policy modules.

---

## 6. Existing architecture position

Current pipeline:

Email Input  
→ Extraction Layer  
→ Normalization Layer  
→ Risk Signal Detection  
→ Policy Reference Layer  
→ AI Assessment  
→ Explainability Layer  
→ Human Decision Layer  
→ Audit Export Layer

C6-A does not remove the Policy Reference Layer.

Instead, it changes its internal source model.

Before C6-A:
- policy references are attached through static/scattered structures

After C6-A:
- policy references are projected from registry-backed policy objects

This is an internal architectural upgrade, not a decision model rewrite.

---

## 7. C6-A module boundaries

### 7.1 PolicyObject model
Responsibility:
- define the schema of a policy artifact
- define versioned governance metadata
- remain descriptive and non-authoritative

### 7.2 Policy loader
Responsibility:
- load policy artifacts from repository fixtures
- provide deterministic, local-only source loading

### 7.3 Policy registry validator
Responsibility:
- validate required fields
- validate id/version integrity
- validate active version consistency
- reject malformed policy objects

### 7.4 Policy registry
Responsibility:
- store validated policy objects
- index them deterministically
- resolve active versions
- support stable lookups

### 7.5 Policy reference adapter
Responsibility:
- convert registry-backed policy objects into legacy-compatible policy_reference output
- preserve Output v0.5 compatibility

---

## 8. Explicit responsibility boundaries

### Registry is allowed to:
- load
- validate
- index
- resolve
- expose deterministic lookup

### Registry is NOT allowed to:
- evaluate applicability
- rank policies
- assign confidence
- alter recommendation logic
- modify severity
- make decisions

### Adapter is allowed to:
- project policy references into legacy-compatible output

### Adapter is NOT allowed to:
- invent new authority fields
- add decisions
- add auto-actions
- add routing logic
- add hidden recommendations

---

## 9. File map for C6-A

### Documentation
- `docs/architecture/C6_POLICY_ENGINE_DESIGN_SPEC.md`
- `docs/contracts/OUTPUT_CONTRACT_V05_COMPAT_C6A.md`
- `docs/snapshots/SNAPSHOT_C6A_POLICY_REGISTRY_FOUNDATION.md`

### Runtime
- `src/types/policy.ts`
- `src/policy/policy-object.ts`
- `src/policy/policy-loader.ts`
- `src/policy/policy-registry-validator.ts`
- `src/policy/policy-registry.ts`
- `src/policy/policy-reference-adapter.ts`
- `src/policy/index.ts`
- `src/validation/validate-policy-registry.ts`

### Fixtures
- `fixtures/policies/credential-handling.policy.json`
- `fixtures/policies/pii-review.policy.json`
- `fixtures/policies/security-incident.policy.json`
- `fixtures/invalid/duplicate-policy-id.json`
- `fixtures/invalid/two-active-policy-versions.json`
- `fixtures/expected/policy/policy-registry.expected.json`
- `fixtures/expected/policy/policy-reference-adapter.expected.json`

---

## 10. Data flow in C6-A

C6-A data flow:

Risk signals  
→ existing policy attachment seam  
→ registry-backed policy resolution  
→ policy reference adapter  
→ legacy-compatible policy_reference  
→ downstream layers unchanged

This means C6-A changes the internal source of policy references, but not the outer contract of the pipeline.

---

## 11. Determinism rules

The following rules are mandatory:

1. Same policy fixtures must always produce the same registry state.
2. Same registry state must always produce the same adapter output.
3. Ordering must be stable.
4. Validation must fail fast on malformed policy artifacts.
5. Registry behavior must not depend on network, randomness, or session-specific state.

---

## 12. Compatibility rule

C6-A operates in **Output v0.5 compatibility mode**.

This means:

- existing output structure remains valid
- existing audit structure remains valid
- policy_reference continues to exist in expected downstream shape
- no contract jump occurs in C6-A

Any future richer policy output belongs to later contract evolution, not to this phase lock.

---

## 13. Validation strategy

C6-A requires verification of:

- type introduction safety
- valid fixture loading
- invalid fixture rejection
- active version integrity
- deterministic registry lookup
- legacy-compatible adapter output
- full build pass
- full demo pass

C6-A is not complete until all validation steps pass.

---

## 14. Snapshot criteria

C6-A may be marked LOCKED only if all of the following are true:

- PolicyObject schema exists
- policy fixtures exist
- invalid fixtures exist
- registry validator exists
- loader exists
- registry exists
- adapter exists
- integration is completed
- Output v0.5 compatibility is preserved
- build passes
- demo passes
- fixtures pass
- snapshot document exists
- commit is pushed

---

## 15. Forward handoff to C6-B

C6-A prepares the foundation for C6-B.

C6-B may later introduce:

- policy evaluator
- structured applicability matching
- policy evaluation trace
- governance constraint projection

However, C6-B must still preserve the same governance principle:

Policy reasoning may enrich the system.  
Decision authority remains outside the policy engine.

---

## 16. Final architectural statement

C6-A is a **foundation phase**.

It does not make the system more autonomous.

It makes the system more structured, versioned, auditable, and governable.

Its success criterion is not new behavior.

Its success criterion is:

**centralized policy integrity with zero decision-authority drift**
