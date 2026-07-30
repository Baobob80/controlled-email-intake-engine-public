export type VersionSelectionReason =
  | "single_active"
  | "policy_bound_match"
  | "exact_policy_match"
  | "latest_compatible"
  | "deprecated_fallback"
  | "no_compatible"
  | "blocked";

export type VersionSelectionPriority =
  | "exact_policy_match"
  | "single_active"
  | "policy_bound_match"
  | "latest_compatible"
  | "deprecated_fallback";

export interface VersionGovernanceRules {
  priority: VersionSelectionPriority[];
}

import { getGovernancePriority } from "../config/config.governance.js";

export const DEFAULT_VERSION_GOVERNANCE_RULES: VersionGovernanceRules = {
  priority: getGovernancePriority()
};
