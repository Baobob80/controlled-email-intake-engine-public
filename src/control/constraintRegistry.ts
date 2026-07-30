import type { ProjectedConstraint } from "../policy/policy-evaluation.js";
import {
  selectConstraintVersion,
  type VersionedConstraintDefinition
} from "./constraintVersioning.js";
import type { VersionSelectionPriority } from "./versionGovernanceRules.js";

export type ConstraintOutcome = "block" | "escalate" | "allow";
export type ConstraintStatus = "pass" | "blocked" | "escalated";

export interface ConstraintDefinition {
  constraintId: string;
  outcome: ConstraintOutcome;
  reasonCode: string;
}

export interface ConstraintHit {
  constraintId: string;
  policyCode: string;
  outcome: ConstraintOutcome;
  reasonCode: string;
}

export interface ConstraintPrecedence {
  ordered_outcomes: ConstraintOutcome[];
  winning_outcome: ConstraintOutcome | null;
  winning_reason: string;
}

export interface ConstraintResult {
  status: ConstraintStatus;
  hits: ConstraintHit[];
  precedence: ConstraintPrecedence;

  version_trace?: {
    constraintId: string;
    selectedVersion: string | null;
    evaluatedVersions: string[];
    reason: string;

    governance_trace?: {
      rule_source: "global_default" | "policy_override";
      effective_priority: VersionSelectionPriority[];
      winning_rule: VersionSelectionPriority | null;
      winning_rule_index: number;
    };
  }[];

  governance_trace?: {
    rule_source: "global_default" | "policy_override";
    effective_priority: VersionSelectionPriority[];
    winning_rule: VersionSelectionPriority | null;
    winning_rule_index: number;
  };
}

export type PolicyConstraintDefinitions = Record<string, ConstraintDefinition>;

export const DEFAULT_PRECEDENCE: ConstraintOutcome[] = [
  "block",
  "escalate",
  "allow"
];

const FALLBACK_DEFINITIONS: PolicyConstraintDefinitions = {
  requires_security_escalation: {
    constraintId: "CR001",
    outcome: "block",
    reasonCode: "security_escalation_block"
  },
  requires_human_review: {
    constraintId: "CR002",
    outcome: "escalate",
    reasonCode: "human_review_escalate"
  },
  preserve_evidence: {
    constraintId: "CR003",
    outcome: "allow",
    reasonCode: "preserve_evidence_required"
  },
  requires_legal_attention: {
    constraintId: "CR004",
    outcome: "escalate",
    reasonCode: "legal_attention_required"
  }
};

function extractPrecedenceOverride(
  constraints: ProjectedConstraint[]
): ConstraintOutcome[] | null {
  for (const c of constraints) {
    if ((c as any).metadata?.precedence_override) {
      return (c as any).metadata.precedence_override as ConstraintOutcome[];
    }
  }
  return null;
}

function resolveWinningOutcome(
  hits: ConstraintHit[],
  precedence: ConstraintOutcome[]
): ConstraintOutcome | null {
  for (const outcome of precedence) {
    if (hits.some(hit => hit.outcome === outcome)) {
      return outcome;
    }
  }
  return null;
}

function mapOutcomeToStatus(
  winningOutcome: ConstraintOutcome | null
): ConstraintStatus {
  if (winningOutcome === "block") return "blocked";
  if (winningOutcome === "escalate") return "escalated";
  return "pass";
}

function buildWinningReason(
  winningOutcome: ConstraintOutcome | null,
  overrideUsed: boolean
): string {
  if (overrideUsed) return "precedence_override_applied";
  if (winningOutcome === "block") return "precedence_block";
  if (winningOutcome === "escalate") return "precedence_escalate";
  if (winningOutcome === "allow") return "precedence_allow";
  return "precedence_none";
}

export function evaluateConstraints(
  projectedConstraints: ProjectedConstraint[] = [],
  policyConstraintDefinitions: PolicyConstraintDefinitions = {},
  versionedDefinitions: VersionedConstraintDefinition[] = []
): ConstraintResult {
  const definitions: PolicyConstraintDefinitions =
    Object.keys(policyConstraintDefinitions).length > 0
      ? policyConstraintDefinitions
      : FALLBACK_DEFINITIONS;

  const hits: ConstraintHit[] = [];
  const version_trace: ConstraintResult["version_trace"] = [];

  let firstTrace: any = null;

  for (const projected of projectedConstraints) {
    let def = definitions[projected.code];

    const versionSelection = selectConstraintVersion(
      projected,
      versionedDefinitions
    );

    if (!firstTrace && versionSelection._trace) {
      firstTrace = versionSelection._trace;
    }

    if (versionSelection.selected) {
      def = {
        constraintId: versionSelection.selected.constraintId,
        outcome: versionSelection.selected.outcome,
        reasonCode: versionSelection.selected.reasonCode
      };
    }

    if (!def) continue;

    hits.push({
      constraintId: def.constraintId,
      policyCode: projected.code,
      outcome: def.outcome,
      reasonCode: def.reasonCode
    });

    version_trace?.push({
      constraintId: def.constraintId,
      selectedVersion: versionSelection.selected?.version ?? null,
      evaluatedVersions: versionSelection.evaluatedVersions,
      reason: versionSelection.reason,
      governance_trace: versionSelection._trace
    });
  }

  const override = extractPrecedenceOverride(projectedConstraints);
  const precedence = override ?? DEFAULT_PRECEDENCE;
  const winningOutcome = resolveWinningOutcome(hits, precedence);

  return {
    status: mapOutcomeToStatus(winningOutcome),
    hits,
    precedence: {
      ordered_outcomes: precedence,
      winning_outcome: winningOutcome,
      winning_reason: buildWinningReason(winningOutcome, !!override)
    },
    version_trace,
    governance_trace: firstTrace || undefined
  };
}
