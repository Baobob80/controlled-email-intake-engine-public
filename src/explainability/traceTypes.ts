import type { PolicyRefId } from "../types/contracts.js";

/**
 * C4 Explainability Layer
 * Decision trace structure
 */

export type DecisionTrace = {
  signals_detected: string[];
  rules_triggered: string[];
  policies_referenced: PolicyRefId[];
  recommendation_basis: string[];
};