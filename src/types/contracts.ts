import type { PolicyEvaluationSummary } from "../policy/policy-evaluation.js";
import type { SignalAdmissibilityResult } from "../governance/admissibility.js";

import type { VersionSelectionPriority } from "../control/versionGovernanceRules.js";

export type Mode = "DEMO" | "LOCAL";

export type InputV01 = {
  input_version: "v0.1";
  mode: Mode;
  email: {
    subject: string;
    body: string;
    from?: string;
    to?: string;
    date?: string;
  };
  context?: {
    language_hint?: "sr" | "en" | "auto";
    user_intent_hint?: string;
  };
};

export type ExtractionCategory =
  | "support"
  | "sales"
  | "billing"
  | "legal"
  | "security"
  | "hr"
  | "medical"
  | "personal"
  | "other";

export type Urgency = "low" | "normal" | "high" | "critical";

export type ExtractionV01 = {
  extraction_version: "v0.1";
  category: ExtractionCategory;
  urgency: Urgency;
  entities: Array<{ type: string; value: string }>;
  asks: Array<{ ask_type: string; description: string }>;
  deadlines: Array<{ raw: string; interpreted_date?: string }>;
  sensitive_claims: string[];
  summary: string;
  extraction_confidence: "low" | "medium" | "high";
  missing_fields: string[];
};

export type SignalSeverity = "low" | "medium" | "high" | "critical";
export type OverallSeverity = "none" | "low" | "medium" | "high" | "critical";

export type RiskSignal = {
  code: string;
  severity: SignalSeverity;
  evidence: string;
};

export type OutputV01 = {
  output_version: "v0.1";
  requires_human_approval: true;
  risk: {
    overall_severity: OverallSeverity;
    signals: RiskSignal[];
    blocked: boolean;
    block_reasons: string[];
  };
  recommendation: {
    recommended_action: "reply" | "request_more_info" | "escalate" | "do_not_reply" | "manual_review";
    routing: "owner" | "legal" | "security" | "billing" | "support" | "hr" | "manual_review";
    rationale: string[];
  };
  draft_reply: {
    enabled: boolean;
    text: string;
  };
};

/* =========================================================
   C-2 POLICY REFERENCE LAYER
   Output enrichment (no decision logic changes)
   ========================================================= */

export type PolicyRefId =
  | "POLICY.SECURITY.CREDENTIALS"
  | "POLICY.LEGAL.THREATS"
  | "POLICY.QUALITY.INSUFFICIENT_CONTEXT"
  | "POLICY.SUPPORT.INVOICE_RESEND";

export type PolicyRefV01 = {
  id: PolicyRefId;
  title: string;
  version: "v0.1";
  doc_path: string;
};

export type OutputVersionV02 = "v0.2";

export type OutputV02 = Omit<OutputV01, "output_version"> & {
  output_version: OutputVersionV02;
  policy_refs: PolicyRefV01[];
};

/* =========================================================
   C-3 HUMAN DECISION LAYER
   AI assessment + human decision + audit
   ========================================================= */

export type HumanDecisionStatus = "pending" | "approved" | "rejected";

export type HumanDecisionAction =
  | "reply"
  | "request_more_info"
  | "escalate"
  | "do_not_reply"
  | "manual_review"
  | null;

export type HumanDecisionV01 = {
  status: HumanDecisionStatus;
  reviewer: string | null;
  decision: HumanDecisionAction;
  notes: string | null;
};

export type AuditTrailV01 = {
  decision_source: "ai_pending_human";
  contract_version: "v0.3";
};

export type OutputVersionV03 = "v0.3";

export type OutputV03 = {
  output_version: OutputVersionV03;
  requires_human_approval: true;
  ai_assessment: Omit<OutputV02, "output_version" | "requires_human_approval">;
  human_decision: HumanDecisionV01;
  audit: AuditTrailV01;
};

/* =========================================================
   C-4 EXPLAINABILITY LAYER
   Deterministic post-rule decision trace
   ========================================================= */

export type DecisionTraceV01 = {
  signals_detected: string[];
  rules_triggered: string[];
  policies_referenced: PolicyRefId[];
  recommendation_basis: string[];
};

export type AIAssessmentV04 = Omit<OutputV02, "output_version" | "requires_human_approval"> & {
  decision_trace: DecisionTraceV01;
};

export type AuditTrailV02 = {
  decision_source: "ai_pending_human";
  contract_version: "v0.4";
};

export type OutputVersionV04 = "v0.4";

export type OutputV04 = {
  output_version: OutputVersionV04;
  requires_human_approval: true;
  ai_assessment: AIAssessmentV04;
  human_decision: HumanDecisionV01;
  audit: AuditTrailV02;
};

/* =========================================================
   C-5 AUDIT EXPORT LAYER
   Structured audit record for every system decision
   ========================================================= */

export type AIAuditRecordType = "AI_AUDIT_RECORD";
export type OutputVersionV05 = "v0.5";

export type OutputVersionV06 = "v0.6";

export type AIAuditRecordV01 = {
  record_type: AIAuditRecordType;
  extraction: ExtractionV01;
  signals: RiskSignal[];
  policy_reference: PolicyRefV01[];
  policy_evaluation: PolicyEvaluationSummary;
  constraint_evaluation?: ConstraintEvaluation;
  ai_assessment: AIAssessmentV04;
  decision_trace: DecisionTraceV01;
  human_decision: HumanDecisionV01;
  timestamp: string;
  contract_version: OutputVersionV05;
  config_provenance?: {
    config_version: string;
    config_hash: string;
  };
};

export type AuditTrailV03 = {
  decision_source: "ai_pending_human";
  contract_version: OutputVersionV05;
  audit_record: AIAuditRecordV01;
};

export type OutputV05 = {
  output_version: OutputVersionV05;
  requires_human_approval: true;
  ai_assessment: AIAssessmentV04;
  human_decision: HumanDecisionV01;
  audit: AuditTrailV03;
};

export interface ConstraintEvaluation {
  status: "pass" | "blocked" | "escalated";
  hits: {
    constraintId: string;
    policyCode: string;
    outcome: string;
    reasonCode: string;
  }[];
  precedence: {
    ordered_outcomes: string[];
    winning_outcome: string | null;
    winning_reason: string;
  };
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




















export type GovernanceCoherenceV01 = {
  status: "coherent" | "incoherent";
  reason: string;
};

export type GovernanceConfidenceV01 = {
  level: "high" | "medium" | "low";
  reason: string;
};

export type GovernanceStabilityV01 = {
  status: "stable" | "unstable";
  reason: string;
};

export type GovernanceHealthAnalyticsV01 = {
  total_governance_signals: number;
  total_governance_alerts: number;
  escalation_ratio: number;
  health_status: "healthy" | "degraded" | "critical";
};

export type GovernanceHealthV01 = {
  status: "healthy" | "degraded" | "critical";
  reason: string;
};

export type GovernanceTelemetryV01 = {
  signal_count: number;
  admissibility_count: number;
  awareness_alert_count: number;
  escalation_active: boolean;
  governance_visibility_active: boolean;
};

export type GovernanceVisibilityV01 = {
  escalation_visible: boolean;
  escalation_count: number;
  escalation_active: boolean;
};

export type AwarenessEscalationV01 = {
  escalation_required: boolean;
  escalation_reason?: string;
};

export type AwarenessQualityV01 = {
  completeness: "complete" | "partial" | "missing";
  signal_alignment: "aligned" | "partial" | "unknown";
  explanation_strength: "strong" | "weak";
};

export type DecisionAwarenessV01 = {
  admissibility_summary: {
    total_signals: number;
    admissible_for_policy: number;
    blocked_by_admissibility: number;
  };
  constraint_impact: {
    constraints_projected: number;
    constraints_blocked_by_admissibility: number;
  };
  decision_context: {
    used_admissibility: boolean;
    used_policy_filtering: boolean;
  };
};

// =======================
// C17-C1 EXTENSION TYPES
// =======================

export type AIAuditRecordV02 = Omit<AIAuditRecordV01, "contract_version"> & {
  contract_version: OutputVersionV06;
  admissibility: SignalAdmissibilityResult[];
  decision_awareness?: DecisionAwarenessV01;
  awareness_quality?: AwarenessQualityV01;
  awareness_alerts?: string[];
  awareness_escalation?: AwarenessEscalationV01;
  governance_visibility?: GovernanceVisibilityV01;
  governance_telemetry?: GovernanceTelemetryV01;
  governance_health?: GovernanceHealthV01;
  governance_health_analytics?: GovernanceHealthAnalyticsV01;
  governance_stability?: GovernanceStabilityV01;
  governance_confidence?: GovernanceConfidenceV01;
  governance_coherence?: GovernanceCoherenceV01;
};

export type AuditTrailV04 = {
  decision_source: "ai_pending_human";
  contract_version: OutputVersionV06;
  audit_record: AIAuditRecordV02;
};

export type OutputV06 = {
  output_version: OutputVersionV06;
  requires_human_approval: true;
  ai_assessment: AIAssessmentV04;
  human_decision: HumanDecisionV01;
  audit: AuditTrailV04;
};
