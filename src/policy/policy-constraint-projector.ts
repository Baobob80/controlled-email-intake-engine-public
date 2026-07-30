import type { PolicyObject } from "../types/policy.js";
import type {
  ProjectedConstraint,
  ProjectedConstraintCode,
} from "./policy-evaluation.js";
import { resolvePolicyVersionGovernance } from "./policy-version-governance.js";
import { getGovernanceOverrideMode } from "../config/config.governance.js";

export function projectPolicyConstraints(
  policy: PolicyObject,
  admissibilityMap?: Record<string, boolean>
): ProjectedConstraint[] {
  const constraints: ProjectedConstraint[] = [];
  const governance = resolvePolicyVersionGovernance(policy);
  const overrideMode = getGovernanceOverrideMode();

  const maybeAdd = (code: ProjectedConstraintCode) => {
    // C17-C5 — admissibility-aware constraint filtering
    if (admissibilityMap && Object.keys(admissibilityMap).length > 0) {
      const hasAdmissibleSignal = Object.values(admissibilityMap).some(v => v === true);
      if (!hasAdmissibleSignal) {
        return;
      }
    }
    constraints.push({
      code,
      source_policy_id: policy.id,
      source_policy_version: policy.version,
      ...(overrideMode === "allow" && governance?.priority
        ? { version_governance_priority: governance.priority }
        : {})
    });
  };

  if (policy.id === "POLICY.SECURITY.CREDENTIALS") {
    maybeAdd("requires_human_review");
    maybeAdd("requires_security_escalation");
    maybeAdd("preserve_evidence");
  }

  if (policy.id === "POLICY.LEGAL.THREATS") {
    maybeAdd("requires_human_review");
    maybeAdd("requires_legal_attention");
    maybeAdd("preserve_evidence");
  }

  if (policy.id === "POLICY.QUALITY.INSUFFICIENT_CONTEXT") {
    maybeAdd("requires_human_review");
  }

  return constraints;
}
