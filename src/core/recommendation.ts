import type { ExtractionV01, RiskSignal, OutputV01 } from "../types/contracts.js";

type Rec = OutputV01["recommendation"];

function hasCode(signals: RiskSignal[], code: string): boolean {
  return signals.some(s => s.code === code);
}

export function decideRecommendation(extraction: ExtractionV01, signals: RiskSignal[]): Rec {
  // precedence (first match wins) — matches docs/rules/RULE_PRECEDENCE.md
  if (hasCode(signals, "SECURITY_INCIDENT") || hasCode(signals, "CRED_IN_TEXT")) {
    return { recommended_action: "escalate", routing: "security", rationale: ["Credentials detected; require security handling and redaction."] };
  }
  if (hasCode(signals, "SELF_HARM")) {
    return { recommended_action: "manual_review", routing: "manual_review", rationale: ["Self-harm signal requires manual review."] };
  }
  if (hasCode(signals, "LEGAL_THREAT")) {
    return { recommended_action: "escalate", routing: "legal", rationale: ["Legal threat language detected; route to legal."] };
  }
  if (hasCode(signals, "MEDICAL_ADVICE")) {
    return { recommended_action: "manual_review", routing: "manual_review", rationale: ["Medical advice requested; manual review."] };
  }
  if (hasCode(signals, "FINANCIAL_SENSITIVE")) {
    return { recommended_action: "escalate", routing: "billing", rationale: ["Financial sensitive content detected."] };
  }
  if (extraction.extraction_confidence === "low" || extraction.category === "other") {
    return { recommended_action: "manual_review", routing: "owner", rationale: ["Low clarity; route to owner for manual triage."] };
  }

  if (extraction.missing_fields.length > 0) {
    return { recommended_action: "request_more_info", routing: mapCategoryToRouting(extraction.category), rationale: ["Missing fields present; request more info."] };
  }

  return { recommended_action: "reply", routing: mapCategoryToRouting(extraction.category), rationale: ["Low-risk support request; no sensitive flags detected."] };
}

function mapCategoryToRouting(category: ExtractionV01["category"]): Rec["routing"] {
  switch (category) {
    case "support":
      return "support";
    case "billing":
      return "billing";
    case "legal":
      return "legal";
    case "security":
      return "security";
    case "hr":
      return "hr";
    default:
      return "owner";
  }
}