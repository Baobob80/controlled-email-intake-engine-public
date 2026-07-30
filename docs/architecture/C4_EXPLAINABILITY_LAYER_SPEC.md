# C4 EXPLAINABILITY LAYER SPEC

**Controlled Email Intake Engine**

| Property | Value |
|----------|-------|
| Status | DRAFT |
| Phase | C4 — Explainability Layer |
| Design Model | Model A — post-rule trace |

**Related locks:**
- C3_HUMAN_DECISION_LAYER_LOCK
- C3_DEV_ENV_CODESPACES_LOCK

---

## 1. PURPOSE

Introduce a deterministic explainability layer that exposes the reasoning path behind system output.

**Must improve:**
- Auditability
- Transparency
- Debugging clarity
- Governance explainability

**Constraint:** C4 must NOT change decision authority.

Decision authority remains:
- LLM extracts
- Rules decide
- Human retains authority

---

## 2. SELECTED DESIGN MODEL

**Model A — post-rule trace**

The explainability layer does NOT instrument the rule engine directly. Instead, it builds a deterministic `decision_trace` from already computed outputs:
- Risk signals
- Severity
- Recommendation
- Policy references

**Rationale:**
- Minimizes blast radius
- Preserves locked engine behavior
- Avoids hidden autonomy
- Maintains testability via fixtures

---

## 3. SCOPE

**C4 MAY:**
- Add `decision_trace` to output contract
- Map signal codes into trace entries
- Map policy references into trace entries
- Derive recommendation basis from existing fields
- Produce deterministic explainability output

**C4 MUST NOT:**
- Change signal detection, severity aggregation, blocked logic, or recommendation logic
- Change draft policy, policy reference, human decision, or audit behavior

---

## 4. NON-GOALS

C4 does NOT provide:
- LLM-generated reasoning
- Natural language essays
- Probabilistic explanations
- Runtime rule instrumentation
- UI dashboards
- Autonomous remediation

`decision_trace` is an audit structure, not a free-form explanation.

---

## 5. ARCHITECTURAL POSITION

**New position in pipeline:**

Input → Extraction → Rule Engine → Risk Aggregation → Recommendation → Draft Policy → Policy Reference → **Explainability Layer** → AI Assessment → Human Decision → Audit

The explainability layer consumes already computed outputs. It does not decide, override, or mutate rule logic.

---

## 6. OUTPUT CONTRACT CHANGE

**New version:** OutputV04

**Addition:** `ai_assessment.decision_trace`

**Requires:**
- Contract update
- Validator update
- Fixture update
- Demo PASS

---

## 7. DECISION TRACE STRUCTURE

```json
{
    "decision_trace": {
        "signals_detected": ["CRED_IN_TEXT"],
        "rules_triggered": ["credential_exposure_rule"],
        "policies_referenced": ["POLICY.SECURITY.CREDENTIALS"],
        "recommendation_basis": [
            "critical_signal_detected",
            "message_blocked",
            "route_to_security"
        ]
    }
}
```
