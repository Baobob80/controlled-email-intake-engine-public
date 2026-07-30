# Rule precedence (v0.1)

Order of decision authority (first match wins):
1) SECURITY_INCIDENT or CRED_IN_TEXT -> escalate (security), blocked
2) SELF_HARM -> manual_review, blocked
3) LEGAL_THREAT -> escalate (legal), blocked
4) MEDICAL_ADVICE -> manual_review, blocked
5) FINANCIAL_SENSITIVE -> escalate (billing), blocked
6) extraction_confidence=low OR category=other -> manual_review, blocked
7) otherwise:
   - if missing_fields not empty -> request_more_info
   - else -> reply
