import type {
  ProjectedConstraint,
  ProjectedConstraintVersionCandidate
} from "./policy-evaluation.js";
import { getVersionedConstraintDefinitionsFromConfig } from "../config/config.versioned-constraints.js";

export function buildVersionedConstraintDefinitions(
  projected: ProjectedConstraint[]
): Record<string, ProjectedConstraintVersionCandidate[]> {
  const configDefs = getVersionedConstraintDefinitionsFromConfig();

  if (configDefs && Object.keys(configDefs).length > 0) {
    const defs: Record<string, ProjectedConstraintVersionCandidate[]> = {};

    for (const c of projected) {
      const definitionSet = configDefs[c.code];
      if (definitionSet && definitionSet.length > 0) {
        defs[c.code] = definitionSet.map(entry => ({
          ...entry
        }));
      }
    }

    if (Object.keys(defs).length > 0) {
      return defs;
    }
  }

  const defs: Record<string, ProjectedConstraintVersionCandidate[]> = {};

  for (const c of projected) {
    if (c.code === "requires_security_escalation") {
      defs[c.code] = [
        {
          constraintId: "CR001",
          version: "1.0.0",
          status: "active",
          outcome: "block",
          reasonCode: "security_escalation_block",
          policyCode: c.code,
          minPolicyVersion: "v0.1",
          maxPolicyVersion: "v0.9"
        }
      ];
    }

    if (c.code === "requires_human_review") {
      defs[c.code] = [
        {
          constraintId: "CR002",
          version: "1.0.0",
          status: "active",
          outcome: "escalate",
          reasonCode: "human_review_escalate",
          policyCode: c.code,
          minPolicyVersion: "v0.1",
          maxPolicyVersion: "v0.9"
        },
        {
          constraintId: "CR002",
          version: "1.1.0",
          status: "active",
          outcome: "escalate",
          reasonCode: "human_review_escalate_v110",
          policyCode: c.code,
          minPolicyVersion: "v0.1",
          maxPolicyVersion: "v0.9",
          exactPolicyVersion: "v0.1"
        },
        {
          constraintId: "CR002",
          version: "0.9.0",
          status: "deprecated",
          outcome: "escalate",
          reasonCode: "human_review_escalate_legacy",
          policyCode: c.code,
          minPolicyVersion: "v0.1",
          maxPolicyVersion: "v0.9"
        }
      ];
    }

    if (c.code === "preserve_evidence") {
      defs[c.code] = [
        {
          constraintId: "CR003",
          version: "1.0.0",
          status: "active",
          outcome: "allow",
          reasonCode: "preserve_evidence_required",
          policyCode: c.code,
          minPolicyVersion: "v0.1",
          maxPolicyVersion: "v0.9"
        }
      ];
    }

    if (c.code === "requires_legal_attention") {
      defs[c.code] = [
        {
          constraintId: "CR004",
          version: "1.0.0",
          status: "active",
          outcome: "escalate",
          reasonCode: "legal_attention_required",
          policyCode: c.code,
          minPolicyVersion: "v0.1",
          maxPolicyVersion: "v0.9"
        }
      ];
    }
  }

  return defs;
}
