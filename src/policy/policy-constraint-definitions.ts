import type { ProjectedConstraint } from "./policy-evaluation.js";
import { getConstraintDefinitionsFromConfig } from "../config/config.constraints.js";

export function buildConstraintDefinitions(
  projected: ProjectedConstraint[]
) {
  const configDefs = getConstraintDefinitionsFromConfig();

  if (configDefs && Object.keys(configDefs).length > 0) {
    const defs: Record<string, any> = {};

    for (const c of projected) {
      const definition = configDefs[c.code];
      if (definition) {
        defs[c.code] = definition;
      }
    }

    if (Object.keys(defs).length > 0) {
      return defs;
    }
  }

  const defs: Record<string, any> = {};

  for (const c of projected) {
    if (c.code === "requires_security_escalation") {
      defs[c.code] = {
        constraintId: "CR001",
        outcome: "block",
        reasonCode: "security_escalation_block"
      };
    }

    if (c.code === "requires_human_review") {
      defs[c.code] = {
        constraintId: "CR002",
        outcome: "escalate",
        reasonCode: "human_review_escalate"
      };
    }

    if (c.code === "preserve_evidence") {
      defs[c.code] = {
        constraintId: "CR003",
        outcome: "allow",
        reasonCode: "preserve_evidence_required"
      };
    }

    if (c.code === "requires_legal_attention") {
      defs[c.code] = {
        constraintId: "CR004",
        outcome: "escalate",
        reasonCode: "legal_attention_required"
      };
    }
  }

  return defs;
}
