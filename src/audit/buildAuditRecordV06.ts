import type {
  ExtractionV01,
  RiskSignal,
  PolicyRefV01,
  HumanDecisionV01,
  ConstraintEvaluation,
  AIAuditRecordV02
} from "../types/contracts.js";

import type { PolicyEvaluationSummary } from "../policy/policy-evaluation.js";
import type { SignalAdmissibilityResult } from "../governance/admissibility.js";
import { deriveAwarenessQuality } from "../governance/semantics/deriveAwarenessQuality.js";
import { deriveAwarenessAlerts } from "../governance/semantics/deriveAwarenessAlerts.js";
import { deriveAwarenessEscalation } from "../governance/semantics/deriveAwarenessEscalation.js";
import { deriveGovernanceVisibility } from "../governance/semantics/deriveGovernanceVisibility.js";
import { deriveGovernanceHealth } from "../governance/semantics/deriveGovernanceHealth.js";
import { deriveGovernanceStability } from "../governance/semantics/deriveGovernanceStability.js";
import { deriveGovernanceConfidence } from "../governance/semantics/deriveGovernanceConfidence.js";
import { deriveGovernanceCoherence } from "../governance/semantics/deriveGovernanceCoherence.js";

const REDACTION_MASK = "[REDACTED]";

const CREDENTIAL_PATTERN =
  /\b(api[_-]?key|token|secret|password)\b\s*[:=]?\s*[A-Za-z0-9_\-]{6,}|sk-[A-Za-z0-9]{6,}|bearer\s+[A-Za-z0-9_\-]{6,}/gi;

function redactString(value: string): string {
  return value.replace(CREDENTIAL_PATTERN, REDACTION_MASK);
}

function deepRedact<T>(input: T): T {
  if (typeof input === "string") {
    return redactString(input) as unknown as T;
  }

  if (Array.isArray(input)) {
    return input.map((item) => deepRedact(item)) as unknown as T;
  }

  if (input && typeof input === "object") {
    const result: any = {};
    for (const key of Object.keys(input as any)) {
      result[key] = deepRedact((input as any)[key]);
    }
    return result;
  }

  return input;
}

export type BuildAuditRecordV06Input = {
  extraction: ExtractionV01;
  signals: RiskSignal[];
  policy_reference: PolicyRefV01[];
  policy_evaluation: PolicyEvaluationSummary;
  ai_assessment: any;
  decision_trace: any;
  human_decision: HumanDecisionV01;
  timestamp: string;
  constraint_evaluation?: ConstraintEvaluation;

  admissibility: SignalAdmissibilityResult[];

  config_provenance?: {
    config_version: string;
    config_hash: string;
  };
};

export function buildAuditRecordV06(
  input: BuildAuditRecordV06Input
): AIAuditRecordV02 {
  
  
  const awareness_quality = deriveAwarenessQuality({
    admissibility: input.admissibility,
    signals: input.signals
  });

  const awareness_alerts = deriveAwarenessAlerts(awareness_quality);

  
  const awareness_escalation = deriveAwarenessEscalation(awareness_alerts);

  const governance_visibility = deriveGovernanceVisibility({
    awarenessAlerts: awareness_alerts,
    escalationRequired: awareness_escalation.escalation_required
  });

  const governance_telemetry = {
    signal_count: input.signals.length,
    admissibility_count: input.admissibility.length,
    awareness_alert_count: awareness_alerts.length,
    escalation_active: awareness_escalation.escalation_required,
    governance_visibility_active: governance_visibility.escalation_visible
  };

  
  const governance_health = deriveGovernanceHealth({
    escalationRequired: awareness_escalation.escalation_required,
    awarenessAlertCount: awareness_alerts.length
  });

  const governance_health_analytics = {
    total_governance_signals: input.signals.length,
    total_governance_alerts: awareness_alerts.length,
    escalation_ratio:
      input.signals.length > 0
        ? awareness_alerts.length / input.signals.length
        : 0,
    health_status: governance_health.status
  };

  
  const governance_stability = deriveGovernanceStability({
    escalationRequired: awareness_escalation.escalation_required,
    awarenessAlertCount: awareness_alerts.length
  });

  const governance_confidence = deriveGovernanceConfidence({
    governanceStabilityStatus: governance_stability.status,
    governanceHealthStatus: governance_health.status,
    awarenessAlertCount: awareness_alerts.length
  });

  const governance_coherence = deriveGovernanceCoherence({
    governanceHealthStatus: governance_health.status,
    governanceStabilityStatus: governance_stability.status,
    governanceConfidenceLevel: governance_confidence.level
  });

  const decision_awareness = {
    admissibility_summary: {
      total_signals: input.signals.length,
      admissible_for_policy: input.admissibility.filter(a => a.admissible_for_policy).length,
      blocked_by_admissibility: input.admissibility.filter(a => !a.admissible_for_policy).length
    },
    constraint_impact: {
      constraints_projected: input.constraint_evaluation?.hits?.length ?? 0,
      constraints_blocked_by_admissibility: 0
    },
    decision_context: {
      used_admissibility: input.admissibility.length > 0,
      used_policy_filtering: true
    }
  };

  return {
    record_type: "AI_AUDIT_RECORD",
    extraction: deepRedact(input.extraction),
    signals: deepRedact(input.signals),
    policy_reference: input.policy_reference,
    policy_evaluation: input.policy_evaluation,
    constraint_evaluation: input.constraint_evaluation,
    ai_assessment: input.ai_assessment,
    decision_trace: input.decision_trace,
    human_decision: input.human_decision,
    timestamp: input.timestamp,
    contract_version: "v0.6",
    admissibility: input.admissibility,
    decision_awareness,
    awareness_quality,
    awareness_alerts,
    awareness_escalation,
    governance_visibility,
    governance_telemetry,
    governance_health,
    governance_health_analytics,
    governance_stability,
    governance_confidence,
    governance_coherence,
    config_provenance: input.config_provenance
  };
}
