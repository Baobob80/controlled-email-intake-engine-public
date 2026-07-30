import type { GovernanceCoherenceV01 } from "../../types/contracts.js";

export function deriveGovernanceCoherence(input: {
  governanceHealthStatus: string;
  governanceStabilityStatus: string;
  governanceConfidenceLevel: string;
}): GovernanceCoherenceV01 {
  return (
    input.governanceHealthStatus === "critical" &&
    input.governanceConfidenceLevel === "high"
  ) ||
    (
      input.governanceStabilityStatus === "unstable" &&
      input.governanceConfidenceLevel === "high"
    ) ||
    (
      input.governanceHealthStatus === "healthy" &&
      input.governanceConfidenceLevel === "low"
    )
    ? {
        status: "incoherent",
        reason: "semantic governance mismatch detected"
      }
    : {
        status: "coherent",
        reason: "governance semantics aligned"
      };
}
