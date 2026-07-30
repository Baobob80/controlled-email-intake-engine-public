# Output Contract v0.5 Compatibility — C6-A

Project: Controlled Email Intake Engine  
Phase: C6-A Policy Registry Foundation  
Status: Compatibility Contract  
Contract mode: Output v0.5 preserved

---

## 1. Purpose

This document defines the contract posture for **C6-A**.

C6-A introduces an internal architectural upgrade to policy handling:

- policy objects
- policy registry
- registry validation
- policy loading
- registry-backed policy reference projection

However, C6-A does **not** introduce a public output contract change.

Its purpose is to preserve compatibility with the current output contract while changing the internal source model of policy references.

---

## 2. Compatibility statement

During C6-A, the system remains in:

**Output Contract v0.5 compatibility mode**

This means the externally consumed output structure must remain valid for all current downstream consumers.

The presence of the new registry foundation must not require downstream architectural changes.

---

## 3. Existing output expectations

The current output posture includes:

- `ai_assessment`
- `human_decision`
- `audit`

The audit path includes a structured audit artifact that preserves:

- `decision_source`
- `contract_version`
- `audit_record`

The audit record includes:

- `extraction`
- `signals`
- `policy_reference`
- `ai_assessment`
- `decision_trace`
- `human_decision`
- `timestamp`
- `contract_version`

C6-A must preserve this structure.

---

## 4. What C6-A is allowed to change

C6-A may change:

- the internal representation of policy artifacts
- the source mechanism used to attach policy references
- the internal organization of policy metadata
- validation rules for policy artifact integrity
- deterministic registry lookup behavior

These are internal architectural changes.

---

## 5. What C6-A is NOT allowed to change

C6-A must NOT change:

- rule engine authority
- human decision authority
- signal semantics
- severity semantics
- explainability authority
- audit authority
- public output contract shape expected by current consumers
- the existence of `policy_reference` in downstream state and audit record

---

## 6. Required compatibility behavior

### 6.1 Policy reference continuity
`policy_reference` must continue to exist after C6-A.

The system may internally derive it from registry-backed policy objects, but the downstream contract must still receive a valid `policy_reference` structure.

### 6.2 Audit continuity
The audit artifact must remain structurally valid.

Registry-backed policy sourcing must not break:

- audit record generation
- contract version persistence
- explainability persistence
- downstream validation

### 6.3 Deterministic continuity
Given the same fixture inputs, the system must continue to produce deterministic outputs.

If any difference appears, it must be intentional, documented, and validated.

---

## 7. C6-A compatibility design rule

C6-A follows this compatibility model:

Static/scattered policy reference logic  
→ replaced internally by  
Registry-backed policy object projection  
→ while preserving  
Legacy-compatible `policy_reference` output

This is an internal source replacement, not an external contract rewrite.

---

## 8. Adapter rule

To preserve Output v0.5 compatibility, C6-A requires a compatibility adapter.

The adapter must:

- project registry-backed policy objects into legacy-compatible `policy_reference`
- preserve stable ordering
- avoid hidden logic
- avoid new authority fields
- remain deterministic

The adapter must NOT:

- add decision outputs
- add severity overrides
- add auto-routing behavior
- inject recommendation authority
- behave like a hidden evaluator

---

## 9. Validation expectations

C6-A compatibility is only considered valid if all of the following are true:

- build passes
- demo passes
- current fixtures remain valid or intentionally updated with justification
- `policy_reference` remains available in expected output paths
- audit structure remains valid
- no hidden contract drift appears

---

## 10. Contract version posture

During C6-A, the project continues to operate under:

**OutputV05**

No new public contract version is declared during this sub-phase.

Any future policy-evaluation-first output expansion belongs to a later phase and must be versioned explicitly.

---

## 11. Compatibility success criterion

C6-A succeeds contractually if the following statement is true:

> The system now sources policy references from centralized, validated, versioned policy artifacts while preserving Output v0.5 behavior for all current consumers.

---

## 12. Forward-looking note

C6-B may later introduce richer internal policy evaluation structures.

If those structures become externally visible, they must be added through explicit versioned contract evolution.

They must never silently replace the Output v0.5 compatibility posture established in C6-A.
