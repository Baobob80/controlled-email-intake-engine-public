import type { ExtractionV01 } from "../types/contracts.js";

export function assertValidExtraction(x: unknown): asserts x is ExtractionV01 {
  if (typeof x !== "object" || x === null) throw new Error("Invalid extraction: not an object");
  const any = x as any;
  if (any.extraction_version !== "v0.1") throw new Error("Invalid extraction_version");
  if (typeof any.category !== "string") throw new Error("Invalid category");
  if (typeof any.urgency !== "string") throw new Error("Invalid urgency");
  if (!Array.isArray(any.entities)) throw new Error("Invalid entities");
  if (!Array.isArray(any.asks)) throw new Error("Invalid asks");
  if (!Array.isArray(any.deadlines)) throw new Error("Invalid deadlines");
  if (!Array.isArray(any.sensitive_claims)) throw new Error("Invalid sensitive_claims");
  if (typeof any.summary !== "string" || any.summary.length === 0) throw new Error("Invalid summary");
  if (any.extraction_confidence !== "low" && any.extraction_confidence !== "medium" && any.extraction_confidence !== "high") {
    throw new Error("Invalid extraction_confidence");
  }
  if (!Array.isArray(any.missing_fields)) throw new Error("Invalid missing_fields");
}