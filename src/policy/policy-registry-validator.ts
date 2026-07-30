import { PolicyObject } from "../types/policy.js";
import { validatePolicyObject } from "./policy-object.js";

export function validatePolicyRegistry(policies: PolicyObject[]): void {
  const ids = new Map<string, PolicyObject[]>();

  for (const policy of policies) {
    validatePolicyObject(policy);

    if (!ids.has(policy.id)) {
      ids.set(policy.id, []);
    }

    ids.get(policy.id)!.push(policy);
  }

  for (const [policyId, versions] of ids.entries()) {
    const active = versions.filter(p => p.status === "active");

    if (active.length > 1) {
      throw new Error(
        `Policy registry invalid: multiple active versions for policy ${policyId}`
      );
    }

    const versionSet = new Set<string>();

    for (const v of versions) {
      if (versionSet.has(v.version)) {
        throw new Error(
          `Policy registry invalid: duplicate version ${v.version} for policy ${policyId}`
        );
      }

      versionSet.add(v.version);
    }
  }
}