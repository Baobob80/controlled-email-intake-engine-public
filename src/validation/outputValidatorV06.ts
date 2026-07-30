import type { OutputV06 } from "../types/contracts.js";

export function assertValidOutputV06(o: unknown): asserts o is OutputV06 {
  if (typeof o !== "object" || o === null) {
    throw new Error("Invalid output: not an object");
  }

  const any = o as any;

  if (any.output_version !== "v0.6") {
    throw new Error("Invalid output_version for v0.6");
  }

  if (any.requires_human_approval !== true) {
    throw new Error("requires_human_approval must be true");
  }

  if (!any.ai_assessment || typeof any.ai_assessment !== "object") {
    throw new Error("ai_assessment missing");
  }

  if (!any.human_decision || typeof any.human_decision !== "object") {
    throw new Error("human_decision missing");
  }

  if (!any.audit || typeof any.audit !== "object") {
    throw new Error("audit missing");
  }

  if (any.audit.contract_version !== "v0.6") {
    throw new Error("audit.contract_version must be v0.6");
  }

  const record = any.audit.audit_record;

  if (!record || typeof record !== "object") {
    throw new Error("audit_record missing");
  }

  if (record.contract_version !== "v0.6") {
    throw new Error("audit_record.contract_version must be v0.6");
  }

  if (!Array.isArray(record.admissibility)) {
    throw new Error("admissibility missing or invalid");
  }

  for (const entry of record.admissibility) {
    if (!entry.code || typeof entry.code !== "string") {
      throw new Error("admissibility.code invalid");
    }

    if (typeof entry.admissible_for_block !== "boolean") {
      throw new Error("admissibility.admissible_for_block invalid");
    }

    if (typeof entry.admissible_for_policy !== "boolean") {
      throw new Error("admissibility.admissible_for_policy invalid");
    }

    if (typeof entry.reason !== "string") {
      throw new Error("admissibility.reason invalid");
    }
  }
}
