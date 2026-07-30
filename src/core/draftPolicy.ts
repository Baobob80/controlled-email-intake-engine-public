import type { RiskSignal } from "../types/contracts.js";

const BLOCK_DRAFT_CODES = new Set<string>([
  "CRED_IN_TEXT",
  "SECURITY_INCIDENT",
  "SELF_HARM",
  "LEGAL_THREAT",
  "MEDICAL_ADVICE",
  "FINANCIAL_SENSITIVE",
  "HARASSMENT",
  "MINOR_INVOLVED",
  "UNKNOWN_CATEGORY"
]);

export function isDraftAllowed(isBlocked: boolean, signals: RiskSignal[]): boolean {
  if (isBlocked) return false;
  return signals.every(s => !BLOCK_DRAFT_CODES.has(s.code));
}