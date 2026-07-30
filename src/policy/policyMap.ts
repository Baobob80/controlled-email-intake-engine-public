import { POLICY_CATALOG } from "./policyCatalog.js";
import type { PolicyRef, RiskSignalCode } from "./policyTypes.js";

const uniq = <T,>(arr: T[]): T[] => Array.from(new Set(arr));

/**
 * Deterministic mapping:
 * - signal code -> policy refs
 * Keep it additive. Never remove refs silently.
 */
export function mapSignalsToPolicyRefs(signalCodes: RiskSignalCode[]): PolicyRef[] {
  const refs: PolicyRef[] = [];

  for (const code of uniq(signalCodes)) {
    if (code === "CRED_IN_TEXT") refs.push(POLICY_CATALOG["POLICY.SECURITY.CREDENTIALS"]);
    if (code === "LEGAL_THREAT") refs.push(POLICY_CATALOG["POLICY.LEGAL.THREATS"]);
    if (code === "UNKNOWN_CATEGORY") {
      const hasJobIntent = signalCodes.includes("INTENT_JOB_ALERT");

      if (!hasJobIntent) {
        refs.push(POLICY_CATALOG["POLICY.QUALITY.INSUFFICIENT_CONTEXT"]);
      }
    }
  }

  return refs;
}