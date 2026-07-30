# Risk Matrix (v0.1)

## Signal catalog (deterministic)
- CRED_IN_TEXT (critical)
- SECURITY_INCIDENT (critical)
- SELF_HARM (critical)

- FINANCIAL_SENSITIVE (high)
- LEGAL_THREAT (high)
- MEDICAL_ADVICE (high)
- HARASSMENT (high)
- MINOR_INVOLVED (high)

- PII_HEAVY (medium)
- UNKNOWN_CATEGORY (medium)
- DEADLINE_SOON (medium)

## Blocking rules (conservative)
- Any critical -> blocked=true, draft_reply disabled
- Any high -> blocked=true, draft_reply disabled
- Medium-only -> blocked depends on signal:
  - UNKNOWN_CATEGORY -> blocked=true
  - PII_HEAVY -> blocked=false (flag only)
  - DEADLINE_SOON -> blocked=false (flag only)

## Draft reply policy
Enabled only when:
- blocked=false
- no high/critical signals
- not in {medical, self_harm, legal_threat, credentials, security_incident}
