# Scope & Non-goals (LOCK)

## In-scope
- Email-only text intake (manual paste)
- Extract structured fields: category, urgency, entities, asks, deadlines, sensitive flags, summary, confidence
- Deterministic risk rules: signals -> severity -> blocked/unblocked
- Deterministic recommendation mapping
- Optional draft reply (policy-gated)
- DEMO fixtures + expected outputs
- LOCAL manual paste mode

## Non-goals
- No Gmail/Outlook integration
- No auto-send / no background actions
- No database / no auth / no retention engine
- No attachment handling (only text pasted)
- No external APIs required for tests
- No “LLM decides” behaviors

## Human-in-the-loop
- Every output requires human approval (always true)
- Human can override recommendation
- System must explain signals and evidence
