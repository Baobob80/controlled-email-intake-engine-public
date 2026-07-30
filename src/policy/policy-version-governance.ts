import type { PolicyObject } from "../types/policy.js";
import type { VersionSelectionPriority } from "../control/versionGovernanceRules.js";

export interface PolicyVersionGovernanceOverride {
  priority: VersionSelectionPriority[];
}

export function resolvePolicyVersionGovernance(
  policy: PolicyObject
): PolicyVersionGovernanceOverride | undefined {
  if (policy.id === "POLICY.SECURITY.CREDENTIALS") {
    return {
      priority: [
        "exact_policy_match",
        "policy_bound_match",
        "latest_compatible",
        "deprecated_fallback"
      ]
    };
  }

  if (policy.id === "POLICY.QUALITY.INSUFFICIENT_CONTEXT") {
    return {
      priority: [
        "latest_compatible",
        "policy_bound_match",
        "deprecated_fallback"
      ]
    };
  }

  return undefined;
}
