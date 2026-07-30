import { normalizeSender } from "../identity/normalizeSender.js";
import { enforceControl } from "../control/controlGate.js";
import { guardAuthority } from "../authority/authorityGuard.js";

import { assertValidInput } from "../validation/inputValidator.js";
import { assertValidExtraction } from "../validation/extractionValidator.js";

import { evaluateRiskSignals } from "../core/ruleEngine.js";
import { buildAuditRecord } from "../audit/buildAuditRecord.js";
import { tryLoadDefaultConfig } from "../config/config.loader.js";
import { computeConfigHash } from "../config/config.fingerprint.js";

import type { InputV01, ExtractionV01 } from "../types/contracts.js";

type PipelineParams = {
  input: InputV01;
  extraction: ExtractionV01;
};

export async function runPipeline(params: PipelineParams) {

  const { input, extraction } = params;

  const loadedConfig = tryLoadDefaultConfig();
  const configProvenance = loadedConfig
    ? {
        config_version: loadedConfig.config.config_version,
        config_hash: computeConfigHash(loadedConfig.raw)
      }
    : undefined;

  // INPUT VALIDATION
  assertValidInput(input);

  // EXTRACTION VALIDATION
  assertValidExtraction(extraction);

  // IDENTITY
  const identity = normalizeSender(input.email.from ?? "unknown");

  // SIGNALS
  const rawText = input.email.body ?? "";
  const signals = evaluateRiskSignals(extraction, rawText);

  // AUTHORITY
  guardAuthority(signals);

  // CONTROL
  const control = enforceControl(signals);

  // EXECUTION
  const execution = control.action === "ALLOW" ? "ALLOW" : "ESCALATE";

  // FIXED DECISION TRACE
  const decision_trace = {
    signals_detected: signals.map(s => s.code),
    rules_triggered: [],
    policies_referenced: [],
    recommendation_basis: [control.reason] // ✅ FIX
  };

  // AUDIT
  const audit = buildAuditRecord({
    constraint_evaluation: control.constraint_evaluation,
    extraction,
    signals,
    policy_reference: [],
    policy_evaluation: { status: "NOT_EVALUATED" } as any,
    ai_assessment: {
      recommendation: execution,
      confidence: "medium",
      decision_trace
    } as any,
    decision_trace,
    human_decision: {
      status: "PENDING"
    } as any,
    timestamp: new Date().toISOString(),
    contract_version: "v0.5",
    config_provenance: configProvenance
  });

  return {
    identity,
    control,
    execution,
    audit
  };
}
