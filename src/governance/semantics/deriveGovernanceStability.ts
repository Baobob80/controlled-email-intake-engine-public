import type { GovernanceStabilityV01 } from "../../types/contracts.js";

export function deriveGovernanceStability(input: {
  escalationRequired: boolean;
  awarenessAlertCount: number;
}): GovernanceStabilityV01 {
  return input.escalationRequired
    ? {
        status: "unstable",
        reason: "active escalation detected"
      }
    : input.awarenessAlertCount > 1
    ? {
        status: "unstable",
        reason: "multiple governance alerts detected"
      }
    : {
        status: "stable",
        reason: "governance state within stable threshold"
      };
}
