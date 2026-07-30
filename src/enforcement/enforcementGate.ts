import type { OutputV01 } from "../types/contracts.js";
import type { ProjectedConstraint } from "../policy/policy-evaluation.js";

export function enforceOutcome(
  baseOutput: OutputV01,
  constraints: ProjectedConstraint[]
): OutputV01 {

  const requiresSecurity = constraints.some(c => c.code === "requires_security_escalation");
  const requiresReview = constraints.some(c => c.code === "requires_human_review");

  // SECURITY OVERRIDE (highest priority)
  if (requiresSecurity) {
    return {
      ...baseOutput,
      recommendation: {
        recommended_action: "escalate",
        routing: "security",
        rationale: [
          ...baseOutput.recommendation.rationale,
          "Policy enforcement: security escalation required"
        ]
      },
      draft_reply: {
        enabled: false,
        text: ""
      }
    };
  }

  // HUMAN REVIEW OVERRIDE
  if (requiresReview && baseOutput.recommendation.recommended_action === "reply") {
    return {
      ...baseOutput,
      recommendation: {
        recommended_action: "manual_review",
        routing: "manual_review",
        rationale: [
          ...baseOutput.recommendation.rationale,
          "Policy enforcement: human review required"
        ]
      },
      draft_reply: {
        enabled: false,
        text: ""
      }
    };
  }

  return baseOutput;
}
