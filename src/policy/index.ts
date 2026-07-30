export { validatePolicyObject } from "./policy-object.js";
export { buildPolicyRegistry } from "./policy-registry.js";
export { validatePolicyRegistry } from "./policy-registry-validator.js";
export { adaptPoliciesToPolicyRefs, adaptRegistryPoliciesToPolicyRefs } from "./policy-reference-adapter.js";
export { loadPoliciesFromFixtures } from "./policy-loader.js";

/**
 * C6-B Policy Evaluation Layer
 */

export { evaluatePolicies } from "./policy-evaluator.js";
export { matchPolicyApplicability } from "./policy-applicability-matcher.js";
export { projectPolicyConstraints } from "./policy-constraint-projector.js";

export type {
  PolicyEvaluationSummary,
  PolicyEvaluationResult,
  ProjectedConstraint,
  ProjectedConstraintCode,
  PolicyEvaluationIntegrityFlag,
} from "./policy-evaluation.js";

export type {
  PolicyEvaluationContext,
} from "./policy-applicability-matcher.js";