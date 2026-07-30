import {
  evaluateConstraints,
  type PolicyConstraintDefinitions
} from "./constraintRegistry.js";
import type { RiskSignal } from "../types/contracts.js";
import type { ProjectedConstraint } from "../policy/policy-evaluation.js";
import type { VersionedConstraintDefinition } from "./constraintVersioning.js";

export function enforceControl(
  signals: RiskSignal[],
  constraints: ProjectedConstraint[] = [],
  policyConstraintDefinitions: PolicyConstraintDefinitions = {},
  versionedDefinitions: VersionedConstraintDefinition[] = []
) {
  const hasCritical = signals.some(s => s.severity === "critical");
  const hasHigh = signals.some(s => s.severity === "high");

  const requiresHumanReview = constraints.some(c => c.code === "requires_human_review");
  const requiresSecurityEscalation = constraints.some(c => c.code === "requires_security_escalation");

  const constraintResult = evaluateConstraints(
    constraints,
    policyConstraintDefinitions,
    versionedDefinitions
  );

  if (constraintResult.status === "blocked") {
    return {
      action: "ESCALATE",
      reason: "CONSTRAINT_BLOCK",
      constraint_evaluation: constraintResult
    };
  }

  if (constraintResult.status === "escalated") {
    return {
      action: "ESCALATE",
      reason: "CONSTRAINT_ESCALATION",
      constraint_evaluation: constraintResult
    };
  }

  if (hasCritical || requiresSecurityEscalation) {
    return {
      action: "ESCALATE",
      reason: "SECURITY_OR_CRITICAL",
      constraint_evaluation: constraintResult
    };
  }

  if (hasHigh || requiresHumanReview) {
    return {
      action: "ESCALATE",
      reason: "POLICY_REQUIRES_REVIEW",
      constraint_evaluation: constraintResult
    };
  }

  return {
    action: "ALLOW",
    reason: "NO_ENFORCED_CONSTRAINT",
    constraint_evaluation: constraintResult
  };
}
