import type { PolicyRefId, PolicyRefV01 } from "../types/contracts.js";
import type { PolicyObject, PolicyRegistryState } from "../types/policy.js";

function comparePolicies(a: PolicyObject, b: PolicyObject): number {
  return a.id.localeCompare(b.id);
}

function toPolicyRefV01(policy: PolicyObject): PolicyRefV01 {
  const primaryReference = policy.references[0];

  if (!primaryReference?.locator) {
    throw new Error(`Policy ${policy.id} is missing a primary document locator`);
  }

  return {
    id: policy.id as PolicyRefId,
    title: policy.title,
    version: policy.version as "v0.1",
    doc_path: primaryReference.locator,
  };
}

export function adaptPoliciesToPolicyRefs(policies: PolicyObject[]): PolicyRefV01[] {
  return [...policies]
    .sort(comparePolicies)
    .map(toPolicyRefV01);
}

export function adaptRegistryPoliciesToPolicyRefs(
  registry: PolicyRegistryState,
  signalCodes: string[]
): PolicyRefV01[] {
  const matched: PolicyObject[] = [];
  const seen = new Set<string>();

  for (const code of signalCodes) {
    const policies = registry.signal_index[code] ?? [];

    for (const policy of policies) {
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

  return adaptPoliciesToPolicyRefs(matched);
}