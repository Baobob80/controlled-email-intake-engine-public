# Controlled Email Intake Engine
## PROJECT PHASE LOCK MAP

This document defines the locked architectural phases of the engine.

Its purpose is to preserve architectural integrity, prevent accidental
regressions, and document the evolutionary path of the system.

The engine follows an **additive architecture principle**:

New layers may extend the system, but must **never silently alter
previous decision layers**.

---

# Core Architectural Principle

LLM extracts  
Rules decide  
Human retains authority

Explainability describes decisions but does not make them.

---

# Phase Overview

| Phase | Layer | Status | Tag |
|------|------|------|------|
| C1 | Deterministic Risk Engine | LOCKED | C1_ENGINE_V0_1_LOCKED |
| C2 | Policy Reference Layer | LOCKED | C2_POLICY_REFERENCE_LAYER_LOCK |
| C3 | Human Decision Layer | LOCKED | C3_HUMAN_DECISION_LAYER_LOCK |
| C4 | Explainability Layer | LOCKED | C4_EXPLAINABILITY_LAYER_LOCK |

Current Output Contract: **OutputV04**

---

# C1 — Deterministic Risk Engine

Tag: `C1_ENGINE_V0_1_LOCKED`

Capabilities:

- extraction contract
- deterministic rule engine
- risk signal evaluation
- signal severity classification

Constraints:

- decision authority is deterministic
- no probabilistic decision making
- LLM acts only as extraction component

---

# C2 — Policy Reference Layer

Tag: `C2_POLICY_REFERENCE_LAYER_LOCK`

Additions:

- policy references attached to signals

Example:


signal -> policy_reference


Constraints:

- policy references do not influence decision logic
- policy references are informational and governance-oriented

---

# C3 — Human Decision Layer

Tag: `C3_HUMAN_DECISION_LAYER_LOCK`

Additions:


human_decision


Structure:


human_decision
status
reviewer
decision
notes


Capabilities:

- manual override
- review workflow
- human authority preservation

Constraints:

Human decision always overrides AI recommendation.

---

# C4 — Explainability Layer

Tag: `C4_EXPLAINABILITY_LAYER_LOCK`

Additions:


decision_trace


Purpose:

Provide deterministic reasoning trace for AI recommendations.

Example structure:


decision_trace
signals_detected
rules_triggered
policy_reference
recommendation_reason


Constraints:

- Explainability is descriptive only
- It must never influence decision logic

---

# Locked Output Structure

OutputV04 structure:


extraction
signals
policy_reference
ai_assessment
decision_trace
human_decision


This contract must remain stable unless a new Output version is declared.

---

# Evolution Rules

Future phases must follow these rules:

1. Additive architecture only
2. Decision engine must remain deterministic
3. Human authority must remain explicit
4. Explainability must remain non-authoritative
5. Contract changes require version upgrade
6. Fixture updates must accompany contract changes

---

# Next Potential Phase

Candidate:

C5 — Audit Export Layer

Goal:

Transform decision outputs into **audit-ready records** suitable for
regulatory review and system monitoring.

Example artifact:


AI_AUDIT_RECORD


Containing:

- extraction
- signals
- policy references
- ai_assessment
- decision_trace
- human_decision
- timestamp
- policy_version
