import type { GovernanceHealthV01 } from "../../types/contracts.js";

export function deriveGovernanceHealth(input: {
  escalationRequired: boolean;
  awarenessAlertCount: number;
}): GovernanceHealthV01 {
  return input.escalationRequired
    ? {
        status: "critical",
        reason: "governance escalation active"
      }
    : input.awarenessAlertCount > 0
    ? {
        status: "degraded",
        reason: "governance alerts detected"
      }
    : {
        status: "healthy",
        reason: "no governance issues detected"
      };
}
