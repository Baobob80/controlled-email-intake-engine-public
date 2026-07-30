const REDACTION_MASK = "[REDACTED]";

/**
 * Simple credential-like pattern (minimal v1)
 */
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
  import type { 
  ExtractionV01,
  RiskSignal,
  PolicyRefV01,
  HumanDecisionV01,
  ConstraintEvaluation,
  AIAuditRecordV01
} from "../types/contracts.js";

import type { PolicyEvaluationSummary } from "../policy/policy-evaluation.js";

export type BuildAuditRecordInput = {
  extraction: ExtractionV01;
  signals: RiskSignal[];
  policy_reference: PolicyRefV01[];
  policy_evaluation: PolicyEvaluationSummary;
  ai_assessment: any;
  decision_trace: any;
  human_decision: HumanDecisionV01;
  timestamp: string;
  contract_version: "v0.5";
  constraint_evaluation?: ConstraintEvaluation;

  config_provenance?: {
    config_version: string;
    config_hash: string;
  };
};

export function buildAuditRecord(input: BuildAuditRecordInput): AIAuditRecordV01 {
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
    contract_version: input.contract_version,
    config_provenance: input.config_provenance
  };
}
