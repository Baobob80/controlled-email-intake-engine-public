export type ConfigVersion = string;

export type ConstraintStatus = "active" | "deprecated" | "blocked";

export type VersionSelectionPriority =
  | "exact_policy_match"
  | "single_active"
  | "policy_bound_match"
  | "latest_compatible"
  | "deprecated_fallback";

export type OverrideMode = "allow" | "disable";
export type ConstraintOutcome = "block" | "escalate" | "allow";

export interface GovernanceConfig {
  version_selection_priority: VersionSelectionPriority[];
  override_mode?: OverrideMode;
}

export interface ConstraintVersionConfig {
  version: string;
  status: ConstraintStatus;
}

export interface ConstraintConfig {
  constraint_id: string;
  versions: ConstraintVersionConfig[];
}

export interface PolicyConstraintBinding {
  constraint_id: string;
  allowed_versions: string[];
}

export interface PolicyConfig {
  policy_id: string;
  version: string;
  constraints: PolicyConstraintBinding[];
  override_priority?: VersionSelectionPriority[];
}

export interface ConstraintDefinitionConfig {
  constraintId: string;
  outcome: ConstraintOutcome;
  reasonCode: string;
}

export type ConstraintDefinitionsConfig = Record<string, ConstraintDefinitionConfig>;

export interface VersionedConstraintDefinitionConfig {
  constraintId: string;
  version: string;
  status: ConstraintStatus;
  outcome: ConstraintOutcome;
  reasonCode: string;
  policyCode: string;
  minPolicyVersion?: string;
  maxPolicyVersion?: string;
  exactPolicyVersion?: string;
}

export type VersionedConstraintDefinitionsConfig = Record<
  string,
  VersionedConstraintDefinitionConfig[]
>;

export interface EngineConfig {
  config_version: ConfigVersion;
  governance: GovernanceConfig;
  policies: PolicyConfig[];
  constraints: ConstraintConfig[];
  constraint_definitions?: ConstraintDefinitionsConfig;
  versioned_constraint_definitions?: VersionedConstraintDefinitionsConfig;
}
