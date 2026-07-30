import { compareVersions } from "./versionCompare.js";
import {
  DEFAULT_VERSION_GOVERNANCE_RULES,
  type VersionGovernanceRules,
  type VersionSelectionReason,
  type VersionSelectionPriority
} from "./versionGovernanceRules.js";
import { getGovernanceOverrideMode } from "../config/config.governance.js";
import type { ProjectedConstraint } from "../policy/policy-evaluation.js";

export type ConstraintVersionStatus = "active" | "deprecated" | "blocked";

export interface VersionedConstraintDefinition {
  constraintId: string;
  version: string;
  status: ConstraintVersionStatus;

  outcome: "block" | "escalate" | "allow";
  reasonCode: string;

  policyCode: string;

  minPolicyVersion?: string;
  maxPolicyVersion?: string;
  exactPolicyVersion?: string;
}

export interface VersionSelectionResult {
  selected: VersionedConstraintDefinition | null;
  evaluatedVersions: string[];
  reason: VersionSelectionReason;

  _trace?: {
    rule_source: "global_default" | "policy_override";
    effective_priority: VersionSelectionPriority[];
    winning_rule: VersionSelectionPriority | null;
    winning_rule_index: number;
  };
}

function isPolicyVersionCompatible(
  projected: ProjectedConstraint,
  definition: VersionedConstraintDefinition
): boolean {
  const policyVersion = projected.source_policy_version;

  if (!policyVersion) return true;

  if (
    definition.minPolicyVersion &&
    compareVersions(policyVersion, definition.minPolicyVersion) < 0
  ) return false;

  if (
    definition.maxPolicyVersion &&
    compareVersions(policyVersion, definition.maxPolicyVersion) > 0
  ) return false;

  return true;
}

function sortByVersionDesc(
  defs: VersionedConstraintDefinition[]
): VersionedConstraintDefinition[] {
  return [...defs].sort((a, b) => compareVersions(b.version, a.version));
}

function resolveEffectiveRules(
  projected: ProjectedConstraint,
  rules: VersionGovernanceRules
): VersionGovernanceRules {
  const overrideMode = getGovernanceOverrideMode();

  if (
    overrideMode === "allow" &&
    projected.version_governance_priority?.length
  ) {
    return { priority: projected.version_governance_priority };
  }

  return rules;
}

function resolveWinningRule(
  reason: VersionSelectionReason,
  priority: VersionSelectionPriority[]
): {
  rule: VersionSelectionPriority | null;
  index: number;
} {
  if (priority.includes(reason as VersionSelectionPriority)) {
    return {
      rule: reason as VersionSelectionPriority,
      index: priority.indexOf(reason as VersionSelectionPriority)
    };
  }

  return {
    rule: null,
    index: -1
  };
}

function buildSelection(
  projected: ProjectedConstraint,
  defs: VersionedConstraintDefinition[],
  compatible: VersionedConstraintDefinition[],
  reason: VersionSelectionReason,
  effectiveRules: VersionGovernanceRules
): VersionSelectionResult | null {
  if (defs.length === 0) return null;

  const sorted = sortByVersionDesc(defs);

  const winning = resolveWinningRule(reason, effectiveRules.priority);

  return {
    selected: sorted[0],
    evaluatedVersions: compatible.map(d => d.version),
    reason,
    _trace: {
      rule_source: projected.version_governance_priority ? "policy_override" : "global_default",
      effective_priority: effectiveRules.priority,
      winning_rule: winning.rule,
      winning_rule_index: winning.index
    }
  };
}

export function selectConstraintVersion(
  projected: ProjectedConstraint,
  definitions: VersionedConstraintDefinition[],
  rules: VersionGovernanceRules = DEFAULT_VERSION_GOVERNANCE_RULES
): VersionSelectionResult {
  const effectiveRules = resolveEffectiveRules(projected, rules);

  const relevant = definitions.filter(d => d.policyCode === projected.code);

  if (relevant.length === 0) {
    return {
      selected: null,
      evaluatedVersions: [],
      reason: "no_compatible"
    };
  }

  const compatible = relevant.filter(d =>
    isPolicyVersionCompatible(projected, d)
  );

  if (compatible.length === 0) {
    return {
      selected: null,
      evaluatedVersions: relevant.map(d => d.version),
      reason: "no_compatible"
    };
  }

  const policyVersion = projected.source_policy_version;
  const active = compatible.filter(d => d.status === "active");
  const deprecated = compatible.filter(d => d.status === "deprecated");

  const exactPolicyActive = policyVersion
    ? active.filter(d => d.exactPolicyVersion === policyVersion)
    : [];

  const singleActive = active.length === 1 ? active : [];

  const policyBoundActive = active.filter(
    d => d.minPolicyVersion !== undefined || d.maxPolicyVersion !== undefined
  );

  for (const priority of effectiveRules.priority) {
    if (priority === "exact_policy_match") {
      const result = buildSelection(projected, exactPolicyActive, compatible, "exact_policy_match", effectiveRules);
      if (result) return result;
    }

    if (priority === "single_active") {
      const result = buildSelection(projected, singleActive, compatible, "single_active", effectiveRules);
      if (result) return result;
    }

    if (priority === "policy_bound_match") {
      const result = buildSelection(projected, policyBoundActive, compatible, "policy_bound_match", effectiveRules);
      if (result) return result;
    }

    if (priority === "latest_compatible") {
      const result = buildSelection(projected, active, compatible, "latest_compatible", effectiveRules);
      if (result) return result;
    }

    if (priority === "deprecated_fallback") {
      const result = buildSelection(projected, deprecated, compatible, "deprecated_fallback", effectiveRules);
      if (result) return result;
    }
  }

  return {
    selected: null,
    evaluatedVersions: compatible.map(d => d.version),
    reason: "blocked"
  };
}
