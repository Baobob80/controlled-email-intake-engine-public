import type { VersionSelectionPriority } from "../control/versionGovernanceRules.js";

export type PolicyApplicabilityStatus =
  | "applicable"
  | "not_applicable"
  | "insufficient_state"
  | "unsupported";

export type PolicyEvaluationCondition = {
  type: string;
  value: string;
  matched: boolean;
};

export type ProjectedConstraintCode =
  | "requires_human_review"
  | "requires_security_escalation"
  | "requires_legal_attention"
  | "preserve_evidence";

export type ProjectedConstraintVersionCandidate = {
  constraintId: string;
  version: string;
  status: "active" | "deprecated" | "blocked";
  outcome: "block" | "escalate" | "allow";
  reasonCode: string;
  policyCode: string;
  minPolicyVersion?: string;
  maxPolicyVersion?: string;
  exactPolicyVersion?: string;
};

export type ProjectedConstraint = {
  code: ProjectedConstraintCode;
  source_policy_id: string;
  source_policy_version?: string;
  version_candidates?: ProjectedConstraintVersionCandidate[];

  version_governance_priority?: VersionSelectionPriority[];
};

export type PolicyEvaluationIntegrityFlag =
  | "missing_policy_id"
  | "missing_policy_version"
  | "unsupported_applicability_clause"
  | "constraint_projection_conflict"
  | "missing_constraint_definition"
  | "missing_versioned_constraint_definition";

export type PolicyEvaluationResult = {
  policy_id: string;
  policy_version: string;
  applicability: PolicyApplicabilityStatus;
  matched_conditions: PolicyEvaluationCondition[];
  unmatched_conditions: PolicyEvaluationCondition[];
  projected_constraints: ProjectedConstraint[];
  constraint_definitions: Record<string, any>;
  non_authoritative: true;
};

export type PolicyEvaluationSummary = {
  evaluated_policies: PolicyEvaluationResult[];
  projected_constraints: ProjectedConstraint[];
  constraint_definitions: Record<string, any>;
  versioned_constraint_definitions?: Record<
    string,
    ProjectedConstraintVersionCandidate[]
  >;
  integrity_flags: PolicyEvaluationIntegrityFlag[];
};
