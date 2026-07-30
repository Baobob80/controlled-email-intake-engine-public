import type { OutputV01, OutputV02, OutputV03, OutputV04, OutputV05 } from "../types/contracts.js";

function isCanonicalV05(output: any): boolean {
  return (
    output &&
    output.audit &&
    output.audit.audit_record &&
    output.audit.audit_record.contract_version === "v0.5" &&
    output.audit.audit_record.record_type === "AI_AUDIT_RECORD"
  );
}


export function assertValidOutput(
  o: unknown
): asserts o is OutputV01 | OutputV02 | OutputV03 | OutputV04 | OutputV05 {
  if (typeof o !== "object" || o === null) {
    throw new Error("Invalid output: not an object");
  }

  const any = o as any;

  // allow v0.1, v0.2, v0.3, v0.4, v0.5
  if (
    any.output_version !== "v0.1" &&
    any.output_version !== "v0.2" &&
    any.output_version !== "v0.3" &&
    any.output_version !== "v0.4" &&
    any.output_version !== "v0.5"
  ) {
    throw new Error("Invalid output_version");
  }

  if (any.requires_human_approval !== true) {
    throw new Error("requires_human_approval must be true");
  }

  // C1 / C2 structure
  if (any.output_version === "v0.1" || any.output_version === "v0.2") {
    if (!any.risk || !any.recommendation || !any.draft_reply) {
      throw new Error("Missing sections");
    }
  }

  // C2 validation
  if (any.output_version === "v0.2") {
    if (!Array.isArray(any.policy_refs)) {
      throw new Error("policy_refs must be an array");
    }

    for (const ref of any.policy_refs) {
      assertValidPolicyRef(ref, "policy_ref");
    }
  }

  // C3 / C4 / C5 validation
  if (
    any.output_version === "v0.3" ||
    any.output_version === "v0.4" ||
    any.output_version === "v0.5"
  ) {
    if (!any.ai_assessment || typeof any.ai_assessment !== "object") {
      throw new Error("ai_assessment missing");
    }

    if (
      !any.ai_assessment.risk ||
      !any.ai_assessment.recommendation ||
      !any.ai_assessment.draft_reply
    ) {
      throw new Error("ai_assessment missing sections");
    }

    if (!Array.isArray(any.ai_assessment.policy_refs)) {
      throw new Error("ai_assessment.policy_refs must be an array");
    }

    for (const ref of any.ai_assessment.policy_refs) {
      assertValidPolicyRef(ref, "ai_assessment policy_ref");
    }

    // C4 / C5 decision trace validation
    if (any.output_version === "v0.4" || any.output_version === "v0.5") {
      assertValidDecisionTrace(any.ai_assessment.decision_trace, "decision_trace");
    }

    if (!any.human_decision || typeof any.human_decision !== "object") {
      throw new Error("human_decision missing");
    }

    if (
      any.human_decision.status !== "pending" &&
      any.human_decision.status !== "approved" &&
      any.human_decision.status !== "rejected"
    ) {
      throw new Error("human_decision.status invalid");
    }

    if (
      any.human_decision.reviewer !== null &&
      typeof any.human_decision.reviewer !== "string"
    ) {
      throw new Error("human_decision.reviewer invalid");
    }

    const allowedDecisions = [
      "reply",
      "request_more_info",
      "escalate",
      "do_not_reply",
      "manual_review",
      null
    ];

    if (!allowedDecisions.includes(any.human_decision.decision)) {
      throw new Error("human_decision.decision invalid");
    }

    if (
      any.human_decision.notes !== null &&
      typeof any.human_decision.notes !== "string"
    ) {
      throw new Error("human_decision.notes invalid");
    }

    if (!any.audit || typeof any.audit !== "object") {
      throw new Error("audit missing");
    }

    if (any.audit.decision_source !== "ai_pending_human") {
      throw new Error("audit.decision_source invalid");
    }

    if (
      any.audit.contract_version !== "v0.3" &&
      any.audit.contract_version !== "v0.4" &&
      any.audit.contract_version !== "v0.5"
    ) {
      throw new Error("audit.contract_version invalid");
    }

    // C5 audit export validation
    if (any.output_version === "v0.5") {
      // C12-2 — formalized canonical proof
      if (!isCanonicalV05(any)) {
        throw new Error("NON_CANONICAL_OUTPUT_DETECTED");
      }

      if (!any.audit.audit_record || typeof any.audit.audit_record !== "object") {
        throw new Error("audit.audit_record missing");
      }

      const record = any.audit.audit_record;

      if (record.record_type !== "AI_AUDIT_RECORD") {
        throw new Error("audit.audit_record.record_type invalid");
      }

      if (!record.extraction || typeof record.extraction !== "object") {
        throw new Error("audit.audit_record.extraction missing");
      }

      if (!Array.isArray(record.signals)) {
        throw new Error("audit.audit_record.signals invalid");
      }

      if (!Array.isArray(record.policy_reference)) {
        throw new Error("audit.audit_record.policy_reference invalid");
      }

      for (const ref of record.policy_reference) {
        assertValidPolicyRef(ref, "audit.audit_record policy_reference");
      }

      if (!record.policy_evaluation || typeof record.policy_evaluation !== "object") {
        throw new Error("audit.audit_record.policy_evaluation missing");
      }

      if (!Array.isArray(record.policy_evaluation.evaluated_policies)) {
        throw new Error("audit.audit_record.policy_evaluation.evaluated_policies invalid");
      }

      if (!Array.isArray(record.policy_evaluation.projected_constraints)) {
        throw new Error("audit.audit_record.policy_evaluation.projected_constraints invalid");
      }

      if (!Array.isArray(record.policy_evaluation.integrity_flags)) {
        throw new Error("audit.audit_record.policy_evaluation.integrity_flags invalid");
      }

      if (!record.ai_assessment || typeof record.ai_assessment !== "object") {
        throw new Error("audit.audit_record.ai_assessment missing");
      }

      if (
        !record.ai_assessment.risk ||
        !record.ai_assessment.recommendation ||
        !record.ai_assessment.draft_reply
      ) {
        throw new Error("audit.audit_record.ai_assessment missing sections");
      }

      if (!Array.isArray(record.ai_assessment.policy_refs)) {
        throw new Error("audit.audit_record.ai_assessment.policy_refs invalid");
      }

      for (const ref of record.ai_assessment.policy_refs) {
        assertValidPolicyRef(ref, "audit.audit_record ai_assessment policy_ref");
      }

      assertValidDecisionTrace(
        record.decision_trace,
        "audit.audit_record.decision_trace"
      );

      if (!record.human_decision || typeof record.human_decision !== "object") {
        throw new Error("audit.audit_record.human_decision missing");
      }

      if (
        record.human_decision.status !== "pending" &&
        record.human_decision.status !== "approved" &&
        record.human_decision.status !== "rejected"
      ) {
        throw new Error("audit.audit_record.human_decision.status invalid");
      }

      if (
        record.human_decision.reviewer !== null &&
        typeof record.human_decision.reviewer !== "string"
      ) {
        throw new Error("audit.audit_record.human_decision.reviewer invalid");
      }

      const allowedAuditDecisions = [
        "reply",
        "request_more_info",
        "escalate",
        "do_not_reply",
        "manual_review",
        null
      ];

      if (!allowedAuditDecisions.includes(record.human_decision.decision)) {
        throw new Error("audit.audit_record.human_decision.decision invalid");
      }

      if (
        record.human_decision.notes !== null &&
        typeof record.human_decision.notes !== "string"
      ) {
        throw new Error("audit.audit_record.human_decision.notes invalid");
      }

      if (typeof record.timestamp !== "string" || record.timestamp.length === 0) {
        throw new Error("audit.audit_record.timestamp invalid");
      }

      if (record.contract_version !== "v0.5") {
        throw new Error("audit.audit_record.contract_version invalid");
      }
    }
  }
}

function assertValidPolicyRef(ref: any, label: string): void {
  if (!ref || typeof ref !== "object") {
    throw new Error(`Invalid ${label}`);
  }

  if (typeof ref.id !== "string") {
    throw new Error(`${label}.id missing`);
  }

  if (typeof ref.title !== "string") {
    throw new Error(`${label}.title missing`);
  }

  if (ref.version !== "v0.1") {
    throw new Error(`${label}.version invalid`);
  }

  if (typeof ref.doc_path !== "string") {
    throw new Error(`${label}.doc_path missing`);
  }
}

function assertValidDecisionTrace(trace: any, label: string): void {
  if (!trace || typeof trace !== "object") {
    throw new Error(`${label} missing`);
  }

  if (!Array.isArray(trace.signals_detected)) {
    throw new Error(`${label}.signals_detected invalid`);
  }

  if (!Array.isArray(trace.rules_triggered)) {
    throw new Error(`${label}.rules_triggered invalid`);
  }

  if (!Array.isArray(trace.policies_referenced)) {
    throw new Error(`${label}.policies_referenced invalid`);
  }

  if (!Array.isArray(trace.recommendation_basis)) {
    throw new Error(`${label}.recommendation_basis invalid`);
  }
}