export type PolicyStatus = "active" | "deprecated" | "draft";

export type PolicyCategory =
  | "security"
  | "privacy"
  | "compliance"
  | "operational"
  | "safety"
  | "governance";

export type PolicyReference = {
  ref_id: string;
  source_type: "internal" | "external";
  source_name: string;
  locator?: string;
  uri?: string;
};

export type GovernanceConstraintType =
  | "review"
  | "handling"
  | "logging"
  | "escalation"
  | "retention";

export type GovernanceConstraint = {
  code: string;
  description: string;
  type: GovernanceConstraintType;
};

export type GovernanceObligation = {
  code: string;
  description: string;
};

export type PolicyScope = {
  intake_channels?: string[];
  signal_codes?: string[];
  severity_levels?: string[];
  domains?: string[];
};

export type PolicyApplicability = {
  signal_codes_any?: string[];
  signal_codes_all?: string[];
  severity_any?: string[];
  extraction_flags_any?: string[];
  intake_channel_any?: string[];
  canonical_fields_any?: string[];
};

export type PolicyMetadata = {
  owner?: string;
  effective_from?: string;
  effective_to?: string;
  created_at?: string;
  updated_at?: string;
};

export type PolicyObject = {
  id: string;
  version: string;
  status: PolicyStatus;
  title: string;
  category: PolicyCategory;
  scope: PolicyScope;
  description: string;
  rationale?: string;
  references: PolicyReference[];
  constraints: GovernanceConstraint[];
  obligations?: GovernanceObligation[];
  applicability: PolicyApplicability;
  tags?: string[];
  metadata: PolicyMetadata;
};

export type PolicyRegistryState = {
  policies: PolicyObject[];
  by_id: Record<string, PolicyObject[]>;
  active_by_id: Record<string, PolicyObject>;
  signal_index: Record<string, PolicyObject[]>;
  category_index: Record<PolicyCategory, PolicyObject[]>;
};

export type LegacyPolicyReferenceEntry = {
  policy_id: string;
  policy_version: string;
  references: PolicyReference[];
};

export type LegacyPolicyReferenceOutput = {
  policy_reference: LegacyPolicyReferenceEntry[];
};