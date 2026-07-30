import {
  EngineConfig,
  ConstraintConfig,
  PolicyConfig,
  ConstraintDefinitionsConfig,
  VersionedConstraintDefinitionsConfig
} from "./config.types.js";

const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
const ALLOWED_OUTCOMES = new Set(["block", "escalate", "allow"]);
const ALLOWED_STATUS = new Set(["active", "deprecated", "blocked"]);

export function validateConfig(config: EngineConfig): void {
  if (!config.config_version) {
    throw new Error("CONFIG_VALIDATION_ERROR: Missing config_version");
  }

  if (!SEMVER_REGEX.test(config.config_version)) {
    throw new Error(
      `CONFIG_VALIDATION_ERROR: Invalid config_version format "${config.config_version}". Expected semver (X.Y.Z)`
    );
  }

  if (!config.governance) {
    throw new Error("CONFIG_VALIDATION_ERROR: Missing governance section");
  }

  if (!Array.isArray(config.governance.version_selection_priority)) {
    throw new Error(
      "CONFIG_VALIDATION_ERROR: governance.version_selection_priority must be an array"
    );
  }

  if (
    config.governance.override_mode !== undefined &&
    config.governance.override_mode !== "allow" &&
    config.governance.override_mode !== "disable"
  ) {
    throw new Error(
      "CONFIG_VALIDATION_ERROR: governance.override_mode must be 'allow' or 'disable'"
    );
  }

  if (!Array.isArray(config.constraints)) {
    throw new Error("CONFIG_VALIDATION_ERROR: constraints must be an array");
  }

  if (!Array.isArray(config.policies)) {
    throw new Error("CONFIG_VALIDATION_ERROR: policies must be an array");
  }

  validateConstraints(config.constraints);
  validatePolicies(config.policies, config.constraints);

  if (config.constraint_definitions !== undefined) {
    validateConstraintDefinitions(config.constraint_definitions);
  }

  if (config.versioned_constraint_definitions !== undefined) {
    validateVersionedConstraintDefinitions(config.versioned_constraint_definitions);
  }
}

function validateConstraints(constraints: ConstraintConfig[]): void {
  const ids = new Set<string>();

  for (const c of constraints) {
    if (ids.has(c.constraint_id)) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: Duplicate constraint_id ${c.constraint_id}`
      );
    }
    ids.add(c.constraint_id);

    if (!Array.isArray(c.versions) || c.versions.length === 0) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: Constraint ${c.constraint_id} has no versions`
      );
    }

    const versionSet = new Set<string>();
    let activeCount = 0;

    for (const v of c.versions) {
      if (versionSet.has(v.version)) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: Duplicate version ${v.version} in constraint ${c.constraint_id}`
        );
      }

      versionSet.add(v.version);

      if (v.status === "active") {
        activeCount++;
      }
    }

    if (activeCount > 1) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: Multiple active versions in constraint ${c.constraint_id}`
      );
    }
  }
}

function validatePolicies(
  policies: PolicyConfig[],
  constraints: ConstraintConfig[]
): void {
  const constraintMap = new Map<string, ConstraintConfig>();

  for (const c of constraints) {
    constraintMap.set(c.constraint_id, c);
  }

  for (const p of policies) {
    for (const binding of p.constraints) {
      const constraint = constraintMap.get(binding.constraint_id);

      if (!constraint) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: Policy ${p.policy_id} references unknown constraint ${binding.constraint_id}`
        );
      }

      const versionSet = new Set(
        constraint.versions.map(v => v.version)
      );

      for (const v of binding.allowed_versions) {
        if (!versionSet.has(v)) {
          throw new Error(
            `CONFIG_VALIDATION_ERROR: Constraint ${binding.constraint_id} missing version ${v}`
          );
        }
      }
    }
  }
}

function validateConstraintDefinitions(
  definitions: ConstraintDefinitionsConfig
): void {
  const seenConstraintIds = new Set<string>();

  for (const [code, definition] of Object.entries(definitions)) {
    if (!code || code.trim().length === 0) {
      throw new Error(
        "CONFIG_VALIDATION_ERROR: constraint_definitions contains an empty code key"
      );
    }

    if (!definition.constraintId || definition.constraintId.trim().length === 0) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: constraint_definitions.${code} missing constraintId`
      );
    }

    if (seenConstraintIds.has(definition.constraintId)) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: Duplicate constraintId ${definition.constraintId} in constraint_definitions`
      );
    }
    seenConstraintIds.add(definition.constraintId);

    if (!ALLOWED_OUTCOMES.has(definition.outcome)) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: constraint_definitions.${code} has invalid outcome ${definition.outcome}`
      );
    }

    if (!definition.reasonCode || definition.reasonCode.trim().length === 0) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: constraint_definitions.${code} missing reasonCode`
      );
    }
  }
}

function validateVersionedConstraintDefinitions(
  definitions: VersionedConstraintDefinitionsConfig
): void {
  const seenTriples = new Set<string>();

  for (const [code, entries] of Object.entries(definitions)) {
    if (!code || code.trim().length === 0) {
      throw new Error(
        "CONFIG_VALIDATION_ERROR: versioned_constraint_definitions contains an empty code key"
      );
    }

    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error(
        `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} must be a non-empty array`
      );
    }

    for (const entry of entries) {
      if (!entry.constraintId || entry.constraintId.trim().length === 0) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} missing constraintId`
        );
      }

      if (!entry.version || entry.version.trim().length === 0) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} missing version`
        );
      }

      if (!ALLOWED_STATUS.has(entry.status)) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} has invalid status ${entry.status}`
        );
      }

      if (!ALLOWED_OUTCOMES.has(entry.outcome)) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} has invalid outcome ${entry.outcome}`
        );
      }

      if (!entry.reasonCode || entry.reasonCode.trim().length === 0) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} missing reasonCode`
        );
      }

      if (!entry.policyCode || entry.policyCode.trim().length === 0) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} missing policyCode`
        );
      }

      const triple = `${entry.policyCode}::${entry.constraintId}::${entry.version}`;
      if (seenTriples.has(triple)) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: Duplicate versioned constraint entry ${triple}`
        );
      }
      seenTriples.add(triple);

      if (entry.exactPolicyVersion !== undefined && entry.exactPolicyVersion.trim().length === 0) {
        throw new Error(
          `CONFIG_VALIDATION_ERROR: versioned_constraint_definitions.${code} has empty exactPolicyVersion`
        );
      }
    }
  }
}
