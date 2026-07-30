# SNAPSHOT
C3_HUMAN_DECISION_LAYER_LOCK

Project:
Controlled Email Intake Engine

Date:
2026

Status:
LOCKED

Tag:
C3_HUMAN_DECISION_LAYER_LOCK

---

# Project Identity

Deterministic AI governance engine for controlled email intake.

Core principle:

LLM extracts  
Rules decide  
Human retains authority

This project implements a controlled intake pipeline for email communication
with deterministic risk classification and mandatory human approval.

---

# Architecture Layers

## Input Layer

InputV01

Represents structured email input.

Fields:
- subject
- body
- sender metadata
- optional context hints

---

## Extraction Layer

ExtractionV01

Extraction may come from:

- LLM
- deterministic mock
- external service

Extraction must pass validation before entering the engine.

Validation enforced by:

src/validation/extractionValidator.ts

---

## Rule Engine Layer

Risk signal detection.

Implemented in:

src/core/ruleEngine.ts

Signals include:

- credential exposure
- legal threat
- unknown category
- low information context

Signals produce severity levels:

low  
medium  
high  
critical

---

## Risk Aggregation

Severity computed by:

src/core/riskSignals.ts

Block logic triggered when:

- critical signals detected
- high signals detected
- unknown category detected

---

## Recommendation Layer

Determines routing and action.

Implemented in:

src/core/recommendation.ts

Possible actions:

reply  
request_more_info  
escalate  
manual_review  
do_not_reply

---

## Draft Policy Layer

Determines if draft replies may be generated.

Implemented in:

src/core/draftPolicy.ts

Draft replies are disabled when risk conditions require escalation.

---

# C-2 Policy Reference Layer

Introduced in C-2.

Purpose:

Attach deterministic policy documentation references
to explain governance decisions.

Files:

src/policy/policyCatalog.ts  
src/policy/policyMap.ts  
src/policy/attachPolicyRefs.ts  

Documentation stored in:

docs/policy/

---

# C-3 Human Decision Layer

Introduced in C-3.

Separates AI analysis from human authority.

Output contract upgraded to:

OutputV03

Structure:

OutputV03
│
├─ ai_assessment
│   ├─ risk
│   ├─ recommendation
│   ├─ draft_reply
│   └─ policy_refs
│
├─ human_decision
│   ├─ status
│   ├─ reviewer
│   ├─ decision
│   └─ notes
│
└─ audit
    ├─ decision_source
    └─ contract_version

---

# Governance Model

AI may:

- classify risk
- recommend actions
- generate draft replies

AI may NOT:

- send emails
- finalize decisions
- bypass human approval

Human authority is mandatory.

---

# Regression Protection

Regression loop uses fixtures:

fixtures/demo  
fixtures/expected

Validation command:

npm run demo

Passing condition:

PASS: all fixtures matched

---

# Locked Guarantees

The following behaviors are frozen:

- deterministic rule engine
- signal detection
- severity logic
- recommendation logic
- draft policy rules

Future phases may not modify these behaviors
without explicit contract version changes.

---

# Next Planned Phase

C-4 Explainability Layer

Goal:

Provide structured reasoning trace for AI decisions.

Planned feature:

decision_trace

Example:

signal → rule → policy → recommendation

This will enable:

- audit explainability
- governance transparency
- debugging of classification logic
