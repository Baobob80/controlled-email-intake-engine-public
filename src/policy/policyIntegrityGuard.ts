import { POLICY_CATALOG } from "./policyCatalog.js";
import { mapSignalsToPolicyRefs } from "./policyMap.js";

const CRITICAL_SIGNAL_EXPECTATIONS = {
  CRED_IN_TEXT: "POLICY.SECURITY.CREDENTIALS",
  LEGAL_THREAT: "POLICY.LEGAL.THREATS",
  UNKNOWN_CATEGORY: "POLICY.QUALITY.INSUFFICIENT_CONTEXT"
} as const;

export function assertPolicyLayerIntegrity(): void {
  for (const [signal, expectedPolicy] of Object.entries(CRITICAL_SIGNAL_EXPECTATIONS)) {

    const refs = mapSignalsToPolicyRefs([signal as any]);

    if (!refs.length) {
      throw new Error(
        `Policy guard violation: signal "${signal}" returned no policy refs`
      );
    }

    const found = refs.some(p => p.id === expectedPolicy);

    if (!found) {
      throw new Error(
        `Policy guard violation: signal "${signal}" must map to policy "${expectedPolicy}"`
      );
    }

    const catalogEntry = POLICY_CATALOG[expectedPolicy as keyof typeof POLICY_CATALOG];

    if (!catalogEntry) {
      throw new Error(
        `Policy guard violation: catalog missing entry for "${expectedPolicy}"`
      );
    }
  }
}