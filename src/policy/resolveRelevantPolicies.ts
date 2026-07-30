import type { RiskSignal } from "../types/contracts.js";
import type { PolicyObject } from "../types/policy.js";
import type { PolicyRefV01 } from "../types/contracts.js";

import { loadPoliciesFromFixtures } from "./policy-loader.js";
import { validatePolicyRegistry } from "./policy-registry-validator.js";
import { buildPolicyRegistry } from "./policy-registry.js";
import { adaptPoliciesToPolicyRefs } from "./policy-reference-adapter.js";

/**
 * Result of resolving relevant policies for given signals.
 *
 * Used by:
 * - C2 policy reference layer
 * - C6-B policy evaluation layer
 *
 * Guarantees:
 * - deterministic output
 * - only signal-matched active policies returned
 */
export type ResolvedPolicies = {
  policy_refs: PolicyRefV01[];
  policy_objects: PolicyObject[];
};

/**
 * Resolve relevant policies from signals.
 *
 * Steps:
 * 1. load policy fixtures
 * 2. validate registry integrity
 * 3. build registry indexes
 * 4. match policies via signal_index
 * 5. return both PolicyObjects and PolicyRefV01
 */
export function resolveRelevantPolicies(signals: RiskSignal[]): ResolvedPolicies {
  const signalCodes = signals.map(s => s.code);

  const policies = loadPoliciesFromFixtures();

  validatePolicyRegistry(policies);

  const registry = buildPolicyRegistry(policies);

  const matched: PolicyObject[] = [];
  const seen = new Set<string>();

  for (const code of signalCodes) {
    const policiesForSignal = registry.signal_index[code] ?? [];

    for (const policy of policiesForSignal) {
      if (policy.status !== "active") {
        continue;
      }

      const key = `${policy.id}@${policy.version}`;

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      matched.push(policy);
    }
  }

  const policy_refs = adaptPoliciesToPolicyRefs(matched);

  return {
    policy_refs,
    policy_objects: matched
  };
}