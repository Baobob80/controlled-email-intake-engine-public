import { PolicyObject } from "../types/policy.js";

export function validatePolicyObject(policy: PolicyObject): void {
  if (!policy.id || typeof policy.id !== "string") {
    throw new Error("Policy validation failed: id is required");
  }

  if (!policy.version || typeof policy.version !== "string") {
    throw new Error(`Policy ${policy.id}: version is required`);
  }

  if (!policy.status) {
    throw new Error(`Policy ${policy.id}: status is required`);
  }

  if (!policy.title) {
    throw new Error(`Policy ${policy.id}: title is required`);
  }

  if (!policy.category) {
    throw new Error(`Policy ${policy.id}: category is required`);
  }

  if (!policy.scope) {
    throw new Error(`Policy ${policy.id}: scope is required`);
  }

  if (!policy.description) {
    throw new Error(`Policy ${policy.id}: description is required`);
  }

  if (!Array.isArray(policy.references)) {
    throw new Error(`Policy ${policy.id}: references must be an array`);
  }

  if (!Array.isArray(policy.constraints)) {
    throw new Error(`Policy ${policy.id}: constraints must be an array`);
  }

  if (!policy.applicability) {
    throw new Error(`Policy ${policy.id}: applicability is required`);
  }

  if (!policy.metadata) {
    throw new Error(`Policy ${policy.id}: metadata is required`);
  }
}