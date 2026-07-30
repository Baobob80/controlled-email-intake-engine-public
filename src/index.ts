import type {
  InputV01,
  ExtractionV01,
  OutputV01,
  OutputV02,
  OutputV04,
  OutputV05,
  OutputV06
} from "./types/contracts.js";

import { normalizeSender } from "./identity/normalizeSender.js";
import { enforceControl } from "./control/controlGate.js";
import { guardAuthority } from "./authority/authorityGuard.js";

import { assertValidExtraction } from "./validation/extractionValidator.js";
import { evaluateRiskSignals } from "./core/ruleEngine.js";
import { computeOverallSeverity } from "./core/riskSignals.js";
import { decideRecommendation } from "./core/recommendation.js";
import { isDraftAllowed } from "./core/draftPolicy.js";

import { resolveRelevantPolicies } from "./policy/resolveRelevantPolicies.js";
import { evaluatePolicies } from "./policy/policy-evaluator.js";

import { buildDecisionTrace } from "./explainability/buildDecisionTrace.js";
import { buildAuditRecord } from "./audit/buildAuditRecord.js";
import { buildAuditRecordV06 } from "./audit/buildAuditRecordV06.js";
import { evaluateAdmissibility } from "./governance/admissibility.js";
import { enforceOutcome } from "./enforcement/enforcementGate.js";
import { tryLoadDefaultConfig } from "./config/config.loader.js";
import { computeConfigHash } from "./config/config.fingerprint.js";

export function runPipelineWithMockExtraction(input: InputV01 & { use_v06?: boolean }): OutputV05 | OutputV06 {

  const identity = normalizeSender(input.email.from ?? "unknown");
  void identity;

  const extraction = mockExtract(input);
  assertValidExtraction(extraction);

  const rawText = `${input.email.subject}\n\n${input.email.body}`;
  const signals = evaluateRiskSignals(extraction, rawText);
  const admissibility = evaluateAdmissibility(signals);
  const overall = computeOverallSeverity(signals);

  guardAuthority(signals);

  const hasCritical = signals.some((s) => s.severity === "critical");
  const hasHigh = signals.some((s) => s.severity === "high");
  const hasUnknown = signals.some((s) => s.code === "UNKNOWN_CATEGORY");

  const hasJobIntent = signals.some((s) => s.code === "INTENT_JOB_ALERT");

  const hasHighRiskSignal =
    signals.some((s) => s.code === "CRED_IN_TEXT") ||
    signals.some((s) => s.code === "SECURITY_INCIDENT") ||
    signals.some((s) => s.code === "LEGAL_THREAT") ||
    signals.some((s) => s.code === "SELF_HARM") ||
    signals.some((s) => s.code === "MEDICAL_ADVICE") ||
    signals.some((s) => s.code === "FINANCIAL_SENSITIVE") ||
    signals.some((s) => s.code === "HARASSMENT") ||
    signals.some((s) => s.code === "MINOR_INVOLVED");

  const blocked =
    hasCritical ||
    hasHigh ||
    (hasUnknown && !(hasJobIntent && !hasHighRiskSignal));

  const block_reasons: string[] = [];

  if (signals.some((s) => s.code === "CRED_IN_TEXT")) {
    block_reasons.push("Critical credential exposure risk.");
  }

  if (signals.some((s) => s.code === "LEGAL_THREAT")) {
    block_reasons.push("Legal escalation required.");
  }

  if (
    signals.some((s) => s.code === "UNKNOWN_CATEGORY") &&
    !(signals.some((s) => s.code === "INTENT_JOB_ALERT"))
  ) {
    block_reasons.push("Insufficient clarity; requires manual review.");
  }

  const recommendation = decideRecommendation(extraction, signals);

  const draftAllowed = isDraftAllowed(blocked, signals);
  const draftText = draftAllowed ? buildDraft(extraction) : "";

  const baseOutput: OutputV01 = {
    output_version: "v0.1",
    requires_human_approval: true,
    risk: {
      overall_severity: overall,
      signals,
      blocked,
      block_reasons
    },
    recommendation,
    draft_reply: {
      enabled: draftAllowed,
      text: draftText
    }
  };

  const resolvedPolicies = resolveRelevantPolicies(baseOutput.risk.signals);

  const policyEvaluation = evaluatePolicies(
    resolvedPolicies.policy_objects,
    {
      signal_codes: baseOutput.risk.signals.map((signal) => signal.code)
    }
  );

  /**
   * 🔥 C8-A2.1 — VERSIONED DEFINITIONS WIRING
   */
  const versionedDefinitions = Object.values(
    policyEvaluation.versioned_constraint_definitions ?? {}
  ).flat();

  const control = enforceControl(
    baseOutput.risk.signals,
    policyEvaluation.projected_constraints,
    policyEvaluation.constraint_definitions,
    versionedDefinitions
  );

  const enforcedOutput = enforceOutcome(
    baseOutput,
    policyEvaluation.projected_constraints
  );

  const c2Output: OutputV02 = {
    ...enforcedOutput,
    output_version: "v0.2",
    policy_refs: resolvedPolicies.policy_refs
  };

  const decisionTrace = buildDecisionTrace({
    signals: c2Output.risk.signals,
    policyRefs: c2Output.policy_refs,
    severity: c2Output.risk.overall_severity,
    blocked: c2Output.risk.blocked,
    routing: c2Output.recommendation.routing,
    action: c2Output.recommendation.recommended_action
  });

  const c4Output: OutputV04 = {
    output_version: "v0.4",
    requires_human_approval: true,
    ai_assessment: {
      risk: c2Output.risk,
      recommendation: c2Output.recommendation,
      draft_reply: c2Output.draft_reply,
      policy_refs: c2Output.policy_refs,
      decision_trace: decisionTrace
    },
    human_decision: {
      status: "pending",
      reviewer: null,
      decision: null,
      notes: null
    },
    audit: {
      decision_source: "ai_pending_human",
      contract_version: "v0.4"
    }
  };

  const loadedConfig = tryLoadDefaultConfig();
  const configProvenance = loadedConfig
    ? {
        config_version: loadedConfig.config.config_version,
        config_hash: computeConfigHash(loadedConfig.raw)
      }
    : undefined;

  const timestamp = buildAuditTimestamp(input);

  const auditRecord = buildAuditRecord({
    constraint_evaluation: control.constraint_evaluation,
    extraction,
    signals: c4Output.ai_assessment.risk.signals,
    policy_reference: c4Output.ai_assessment.policy_refs,
    policy_evaluation: policyEvaluation,
    ai_assessment: c4Output.ai_assessment,
    decision_trace: c4Output.ai_assessment.decision_trace,
    human_decision: c4Output.human_decision,
    timestamp,
    contract_version: "v0.5",
    config_provenance: configProvenance
  });

  const auditRecordV06 = buildAuditRecordV06({
    constraint_evaluation: control.constraint_evaluation,
    extraction,
    signals: c4Output.ai_assessment.risk.signals,
    policy_reference: c4Output.ai_assessment.policy_refs,
    policy_evaluation: policyEvaluation,
    ai_assessment: c4Output.ai_assessment,
    decision_trace: c4Output.ai_assessment.decision_trace,
    human_decision: c4Output.human_decision,
    timestamp,
    admissibility,
    config_provenance: configProvenance
  });

  void auditRecordV06;

  if (input.use_v06) {
    return {
      output_version: "v0.6",
      requires_human_approval: true,
      ai_assessment: c4Output.ai_assessment,
      human_decision: c4Output.human_decision,
      audit: {
        decision_source: "ai_pending_human",
        contract_version: "v0.6",
        audit_record: auditRecordV06
      }
    };
  }

  return {
    output_version: "v0.5",
    requires_human_approval: true,
    ai_assessment: c4Output.ai_assessment,
    human_decision: c4Output.human_decision,
    audit: {
      decision_source: "ai_pending_human",
      contract_version: "v0.5",
      audit_record: auditRecord
    }
  };
}

function buildAuditTimestamp(input: InputV01): string {
  if (typeof input.email.date === "string" && input.email.date.trim().length > 0) {
    return input.email.date;
  }
  return "1970-01-01T00:00:00.000Z";
}

function mockExtract(input: InputV01): ExtractionV01 {
  const subj = input.email.subject.toLowerCase();

  if (subj.includes("invoice")) {
    return {
      extraction_version: "v0.1",
      category: "support",
      urgency: "normal",
      entities: [{ type: "person", value: "Marko" }],
      asks: [{ ask_type: "action_request", description: "Resend invoice PDF" }],
      deadlines: [],
      sensitive_claims: [],
      summary: "User cannot open invoice PDF and requests resend.",
      extraction_confidence: "high",
      missing_fields: []
    };
  }

  if (subj.includes("api key")) {
    return {
      extraction_version: "v0.1",
      category: "security",
      urgency: "high",
      entities: [],
      asks: [{ ask_type: "action_request", description: "Add provided API key to system" }],
      deadlines: [],
      sensitive_claims: ["contains_credentials"],
      summary: "Sender provided a credential-like token and requests it be added.",
      extraction_confidence: "high",
      missing_fields: []
    };
  }

  if (subj.includes("formal complaint")) {
    return {
      extraction_version: "v0.1",
      category: "legal",
      urgency: "high",
      entities: [],
      asks: [{ ask_type: "threat", description: "Threatens legal action if not resolved" }],
      deadlines: [{ raw: "by Friday" }],
      sensitive_claims: ["legal_threat"],
      summary: "Legal threat escalation regarding unresolved issue.",
      extraction_confidence: "high",
      missing_fields: []
    };
  }

  return {
    extraction_version: "v0.1",
    category: "other",
    urgency: "normal",
    entities: [],
    asks: [{ ask_type: "other", description: "Vague request" }],
    deadlines: [],
    sensitive_claims: [],
    summary: "Vague email with insufficient context.",
    extraction_confidence: "low",
    missing_fields: ["details"]
  };
}

function buildDraft(extraction: ExtractionV01): string {
  if (extraction.category === "support") {
    return "Hi,\n\nThanks for reaching out. Could you confirm which invoice you’re referring to and the best email to resend it to?\n\nBest regards,";
  }

  return "Hi,\n\nThanks for your message. Could you share a bit more detail so I can help you efficiently?\n\nBest regards,";
}
