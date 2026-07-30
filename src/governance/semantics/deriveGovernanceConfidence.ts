import type { GovernanceConfidenceV01 } from "../../types/contracts.js";

export function deriveGovernanceConfidence(input: {
  governanceStabilityStatus: string;
  governanceHealthStatus: string;
  awarenessAlertCount: number;
}): GovernanceConfidenceV01 {
  return input.governanceStabilityStatus === "unstable" ||
    input.governanceHealthStatus === "critical"
    ? {
        level: "low",
        reason: "governance instability detected"
      }
    : input.awarenessAlertCount > 0 ||
      input.governanceHealthStatus === "degraded"
    ? {
        level: "medium",
        reason: "partial governance degradation detected"
      }
    : {
        level: "high",
        reason: "governance interpretation highly consistent"
      };
}
