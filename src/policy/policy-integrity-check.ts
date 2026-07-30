import type {
  PolicyEvaluationIntegrityFlag,
  ProjectedConstraint,
  ProjectedConstraintVersionCandidate
} from "./policy-evaluation.js";

export function collectPolicyIntegrityFlags(input: {
  projected_constraints: ProjectedConstraint[];
  constraint_definitions: Record<string, any>;
  versioned_constraint_definitions?: Record<string, ProjectedConstraintVersionCandidate[]>;
}): PolicyEvaluationIntegrityFlag[] {
  const flags = new Set<PolicyEvaluationIntegrityFlag>();

  for (const projected of input.projected_constraints) {
    const plain = input.constraint_definitions[projected.code];
    const versioned = input.versioned_constraint_definitions?.[projected.code] ?? [];

    if (!plain) {
      flags.add("missing_constraint_definition");
      continue;
    }

    if (!Array.isArray(versioned) || versioned.length === 0) {
      flags.add("missing_versioned_constraint_definition");
      continue;
    }

    const hasMatchingConstraintId = versioned.some(
      candidate => candidate.constraintId === plain.constraintId
    );

    if (!hasMatchingConstraintId) {
      flags.add("constraint_projection_conflict");
    }
  }

  return Array.from(flags);
}
