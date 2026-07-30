import type { RiskSignal, PolicyRefV01 } from "../types/contracts.js";
import { resolveRelevantPolicies } from "./resolveRelevantPolicies.js";

/**
 * attachPolicyRefs
 *
 * C-2 enrichment layer:
 * - derives policy references from final risk signals
 * - does not modify any engine decisions
 * - deterministic only
 *
 * C6-A / C6-B shared seam:
 * - policy references come from resolved relevant policies
 * - external C2 behavior remains preserved
 */
export function attachPolicyRefs(signals: RiskSignal[]): PolicyRefV01[] {
  return resolveRelevantPolicies(signals).policy_refs;
}