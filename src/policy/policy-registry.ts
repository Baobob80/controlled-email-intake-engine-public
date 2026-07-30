import { PolicyObject, PolicyRegistryState, PolicyCategory } from "../types/policy.js";
import { validatePolicyObject } from "./policy-object.js";

export function buildPolicyRegistry(policies: PolicyObject[]): PolicyRegistryState {
  const by_id: Record<string, PolicyObject[]> = {};
  const active_by_id: Record<string, PolicyObject> = {};
  const signal_index: Record<string, PolicyObject[]> = {};
  const category_index: Record<PolicyCategory, PolicyObject[]> = {
    security: [],
    privacy: [],
    compliance: [],
    operational: [],
    safety: [],
    governance: [],
  };

  for (const policy of policies) {
    validatePolicyObject(policy);

    if (!by_id[policy.id]) {
      by_id[policy.id] = [];
    }

    by_id[policy.id].push(policy);

    if (policy.status === "active") {
      if (active_by_id[policy.id]) {
        throw new Error(`Multiple active versions for policy ${policy.id}`);
      }

      active_by_id[policy.id] = policy;
    }

    category_index[policy.category].push(policy);

    if (policy.applicability?.signal_codes_any) {
      for (const signal of policy.applicability.signal_codes_any) {
        if (!signal_index[signal]) {
          signal_index[signal] = [];
        }

        signal_index[signal].push(policy);
      }
    }
  }

  return {
    policies,
    by_id,
    active_by_id,
    signal_index,
    category_index,
  };
}