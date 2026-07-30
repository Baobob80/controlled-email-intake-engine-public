import { buildConstraintDefinitions } from "./policy-constraint-definitions.js";
import { buildVersionedConstraintDefinitions } from "./policy-constraint-versioned-definitions.js";

import type { PolicyObject } from "../types/policy.js";
import type {
  PolicyEvaluationIntegrityFlag,
  PolicyEvaluationResult,
  PolicyEvaluationSummary,
  ProjectedConstraint,
} from "./policy-evaluation.js";

import type { PolicyEvaluationContext } from "./policy-applicability-matcher.js";

import { matchPolicyApplicability } from "./policy-applicability-matcher.js";
import { projectPolicyConstraints } from "./policy-constraint-projector.js";
import { collectPolicyIntegrityFlags } from "./policy-integrity-check.js";

export function evaluatePolicies(
  policies: PolicyObject[],
  context: PolicyEvaluationContext
): PolicyEvaluationSummary {

  const evaluated_policies: PolicyEvaluationResult[] = [];
  const projected_constraints: ProjectedConstraint[] = [];
  const integrity_flags: PolicyEvaluationIntegrityFlag[] = [];

  const seenConstraintKeys = new Set<string>();

  for (const policy of policies) {

    if (!policy.id) {
      integrity_flags.push("missing_policy_id");
      continue;
    }

    if (!policy.version) {
      integrity_flags.push("missing_policy_version");
      continue;
    }

    const match = matchPolicyApplicability(policy, context);

    if (match.applicability === "unsupported") {
      integrity_flags.push("unsupported_applicability_clause");
    }

    const constraintsForPolicy =
      match.applicability === "applicable"
        ? projectPolicyConstraints(policy, (context as any).admissibilityMap)
        : [];

    for (const constraint of constraintsForPolicy) {
      const key = `${constraint.code}::${constraint.source_policy_id}`;

      if (seenConstraintKeys.has(key)) {
        integrity_flags.push("constraint_projection_conflict");
        continue;
      }

      seenConstraintKeys.add(key);
      projected_constraints.push(constraint);
    }

    evaluated_policies.push({
      policy_id: policy.id,
      policy_version: policy.version,
      applicability: match.applicability,
      matched_conditions: match.matched_conditions,
      unmatched_conditions: match.unmatched_conditions,
      projected_constraints: constraintsForPolicy,
      non_authoritative: true,
      constraint_definitions: {},
    });
  }

  const constraint_definitions =
    buildConstraintDefinitions(projected_constraints);

  const versioned_constraint_definitions =
    buildVersionedConstraintDefinitions(projected_constraints);

  const binding_integrity_flags = collectPolicyIntegrityFlags({
    projected_constraints,
    constraint_definitions,
    versioned_constraint_definitions
  });

  return {
    constraint_definitions,

    // ✅ C8 ACTIVE FEED
    versioned_constraint_definitions,

    evaluated_policies,
    projected_constraints,
    integrity_flags: [...integrity_flags, ...binding_integrity_flags],
  };
}
