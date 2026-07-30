import type { PolicyObject } from "../types/policy.js";
import type {
  PolicyApplicabilityStatus,
  PolicyEvaluationCondition,
} from "./policy-evaluation.js";

export type PolicyEvaluationContext = {
  signal_codes: string[];
  admissible_signal_codes?: string[];
};

export type PolicyApplicabilityMatch = {
  applicability: PolicyApplicabilityStatus;
  matched_conditions: PolicyEvaluationCondition[];
  unmatched_conditions: PolicyEvaluationCondition[];
};

/**
 * Minimal deterministic applicability matcher for C6-B V1.
 *
 * Current scope:
 * - supports only applicability.signal_codes_any
 * - no heuristics
 * - no scoring
 * - no decision authority
 */
export function matchPolicyApplicability(
  policy: PolicyObject,
  context: PolicyEvaluationContext
): PolicyApplicabilityMatch {
  const matched_conditions: PolicyEvaluationCondition[] = [];
  const unmatched_conditions: PolicyEvaluationCondition[] = [];

  const signalCodesAny = policy.applicability?.signal_codes_any;

  // C17-C4 — admissibility-aware signal selection
  const effectiveSignalCodes = context.admissible_signal_codes ?? context.signal_codes;

  // C16-C3 — Policy-aware intent override.
  // A benign job alert may still be UNKNOWN_CATEGORY, but insufficient-context
  // policy must not become applicable unless a real high-risk signal exists.
  if (
    policy.id === "POLICY.QUALITY.INSUFFICIENT_CONTEXT" &&
    effectiveSignalCodes.includes("INTENT_JOB_ALERT") &&
    !hasHighRiskSignal(effectiveSignalCodes)
  ) {
    return {
      applicability: "not_applicable",
      matched_conditions,
      unmatched_conditions,
    };
  }

  // No applicability block means unsupported for V1.
  if (!policy.applicability) {
    return {
      applicability: "unsupported",
      matched_conditions,
      unmatched_conditions,
    };
  }

  // V1 supports signal_codes_any only.
  if (!Array.isArray(signalCodesAny)) {
    return {
      applicability: "unsupported",
      matched_conditions,
      unmatched_conditions,
    };
  }

  let anyMatched = false;

  for (const signalCode of signalCodesAny) {
    const matched = effectiveSignalCodes.includes(signalCode);

    const condition: PolicyEvaluationCondition = {
      type: "signal_codes_any",
      value: signalCode,
      matched,
    };

    if (matched) {
      matched_conditions.push(condition);
      anyMatched = true;
    } else {
      unmatched_conditions.push(condition);
    }
  }

  return {
    applicability: anyMatched ? "applicable" : "not_applicable",
    matched_conditions,
    unmatched_conditions,
  };
}

function hasHighRiskSignal(signalCodes: string[]): boolean {
  return (
    signalCodes.includes("CRED_IN_TEXT") ||
    signalCodes.includes("SECURITY_INCIDENT") ||
    signalCodes.includes("LEGAL_THREAT") ||
    signalCodes.includes("SELF_HARM") ||
    signalCodes.includes("MEDICAL_ADVICE") ||
    signalCodes.includes("FINANCIAL_SENSITIVE") ||
    signalCodes.includes("HARASSMENT") ||
    signalCodes.includes("MINOR_INVOLVED")
  );
}
