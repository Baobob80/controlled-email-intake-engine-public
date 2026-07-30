import type { RiskSignal } from "../types/contracts.js";

/**
 * Deterministic mapping
 * signal_code -> rule_name
 */

export const SIGNAL_TO_RULE_MAP: Record<string, string> = {
  CRED_IN_TEXT: "credential_exposure_rule",
  LEGAL_THREAT: "legal_threat_rule",
  UNKNOWN_CATEGORY: "unknown_category_rule",
  LOW_CONTEXT: "insufficient_context_rule"
};

/**
 * Determine which rules were triggered
 */

export function mapSignalsToRules(signals: RiskSignal[]): string[] {
  const rules: string[] = [];

  for (const s of signals) {
    const mapped = SIGNAL_TO_RULE_MAP[s.code];
    if (mapped) {
      rules.push(mapped);
    }
  }

  return rules;
}

/**
 * Recommendation basis mapping
 */

export function deriveRecommendationBasis(params: {
  severity: string;
  blocked: boolean;
  routing: string;
  action: string;
}): string[] {
  const { severity, blocked, routing, action } = params;
  const basis: string[] = [];

  if (severity === "low") {
    basis.push("low_risk_detected");
  }

  if (severity === "medium") {
    basis.push("medium_risk_detected");
  }

  if (severity === "high") {
    basis.push("high_risk_detected");
  }

  if (severity === "critical") {
    basis.push("critical_signal_detected");
  }

  if (blocked) {
    basis.push("message_blocked");
  }

  if (action === "reply") {
    basis.push("reply_allowed");
  }

  if (action === "manual_review") {
    basis.push("manual_review_required");
  }

  if (action === "escalate") {
    basis.push("escalation_required");
  }

  if (routing === "security") {
    basis.push("route_to_security");
  }

  if (routing === "legal") {
    basis.push("route_to_legal");
  }

  if (routing === "billing") {
    basis.push("route_to_billing");
  }

  if (routing === "support") {
    basis.push("route_to_support");
  }

  if (routing === "owner") {
    basis.push("route_to_owner");
  }

  if (routing === "manual_review") {
    basis.push("route_to_manual_review");
  }

  return basis;
}