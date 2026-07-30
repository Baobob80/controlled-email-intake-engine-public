import type { RiskSignal, PolicyRefV01 } from "../types/contracts.js";
import type { DecisionTrace } from "./traceTypes.js";
import { mapSignalsToRules, deriveRecommendationBasis } from "./traceMap.js";

/**
 * Build deterministic decision trace
 */

export function buildDecisionTrace(params: {
  signals: RiskSignal[];
  policyRefs: PolicyRefV01[];
  severity: string;
  blocked: boolean;
  routing: string;
  action: string;
}): DecisionTrace {
  const { signals, policyRefs, severity, blocked, routing, action } = params;

  const signalsDetected = signals.map(s => s.code);

  const rulesTriggered = mapSignalsToRules(signals);

  const policiesReferenced = policyRefs.map(p => p.id);

  const recommendationBasis = deriveRecommendationBasis({
    severity,
    blocked,
    routing,
    action
  });

  return {
    signals_detected: signalsDetected,
    rules_triggered: rulesTriggered,
    policies_referenced: policiesReferenced,
    recommendation_basis: recommendationBasis
  };
}