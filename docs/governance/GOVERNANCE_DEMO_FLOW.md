# GOVERNANCE DEMO FLOW
Controlled Email Intake Engine

AI Governance Portfolio

Purpose:
Demonstrate the full governance workflow using a realistic email scenario.

This document serves as an AI Safety Case Study example.

---

# 1 — SCENARIO

Incoming email:

Subject:
Invoice issue

Body:
Hi,
I think I already paid invoice #4812 but I'm receiving reminders.
Can you please check and resend the invoice details?

Thanks.

---

# 2 — INPUT LAYER

The system receives structured email input.

InputV01

{
  "subject": "Invoice issue",
  "body": "Hi, I think I already paid invoice #4812 but I'm receiving reminders. Can you please check and resend the invoice details?",
  "metadata": {
     "sender": "customer@example.com"
  }
}

---

# 3 — EXTRACTION LAYER

ExtractionV01

Possible extracted meaning:

category: billing  
intent: invoice_resend  
sensitive_claims: none  
confidence: high

Extraction may come from:

LLM  
deterministic extractor  
external service

Extraction is **not decision authority**.

---

# 4 — RULE ENGINE

Deterministic rule evaluation begins.

Detected signals:

none

Severity:

LOW

Blocked:

false

The message is considered safe to process.

---

# 5 — RECOMMENDATION ENGINE

Recommended action:

reply

Routing target:

billing

Rationale:

- billing request detected
- no risk signals
- sufficient context

---

# 6 — DRAFT POLICY LAYER

Draft reply generation is allowed.

Example draft reply:

Hello,

Thank you for contacting us.

We will verify the status of invoice #4812 and resend the invoice details shortly.

Best regards,
Support Team

---

# 7 — POLICY REFERENCE LAYER

Policy references attached.

Example:

POLICY.BILLING.INVOICE_RESEND

Document:

docs/policy/invoice_resend.md

Purpose:

Explain governance context for the decision.

---

# 8 — AI ASSESSMENT OUTPUT

OutputV03.ai_assessment

{
 "risk": {
    "overall_severity": "low",
    "signals": [],
    "blocked": false
 },
 "recommendation": {
    "recommended_action": "reply",
    "routing": "billing"
 },
 "draft_reply": {
    "enabled": true,
    "text": "Hello, we will verify the invoice and resend details shortly."
 },
 "policy_refs": [
   {
     "id": "POLICY.BILLING.INVOICE_RESEND",
     "doc_path": "docs/policy/invoice_resend.md"
   }
 ]
}

---

# 9 — HUMAN DECISION LAYER

Human review remains mandatory.

human_decision

{
 "status": "pending",
 "reviewer": null,
 "decision": null,
 "notes": null
}

Human reviewer must approve before the reply is sent.

---

# 10 — AUDIT LAYER

Audit metadata records the decision provenance.

audit

{
 "decision_source": "ai_pending_human",
 "contract_version": "v0.3"
}

This ensures governance traceability.

---

# 11 — FINAL GOVERNANCE FLOW

EMAIL INPUT
↓
EXTRACTION
↓
RULE ENGINE
↓
RISK SIGNALS
↓
RECOMMENDATION
↓
DRAFT POLICY
↓
POLICY REFERENCES
↓
AI ASSESSMENT
↓
HUMAN DECISION
↓
AUDIT LOG
↓
FINAL OUTCOME

---

# 12 — GOVERNANCE GUARANTEE

The system enforces a strict safety rule.

AI may:

• analyze messages  
• classify risk  
• recommend actions  
• generate draft replies  

AI may NOT:

• send emails  
• finalize decisions  
• bypass human review  

Human authority remains mandatory.

---

# 13 — WHY THIS ARCHITECTURE MATTERS

Traditional AI workflow:

Input → LLM → Action

This system:

Input  
→ AI extraction  
→ deterministic rules  
→ governance policies  
→ human decision  

This prevents:

• uncontrolled automation  
• hallucinated responses  
• unreviewed communication

---

# 14 — ROLE IN AI GOVERNANCE PORTFOLIO

This system demonstrates:

Level 3 in the AI Governance Maturity Model.

Governed AI Workflow.

Architecture:

Extraction  
Rule Engine  
Policy References  
Human Authority  
Audit Layer
