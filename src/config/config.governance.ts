import { tryLoadDefaultConfig } from "./config.loader.js";
import type { VersionSelectionPriority } from "../control/versionGovernanceRules.js";

export type GovernanceOverrideMode = "allow" | "disable";

const FALLBACK_PRIORITY: VersionSelectionPriority[] = [
  "exact_policy_match",
  "single_active",
  "policy_bound_match",
  "latest_compatible",
  "deprecated_fallback"
];

const FALLBACK_OVERRIDE_MODE: GovernanceOverrideMode = "allow";

export function getGovernancePriority(): VersionSelectionPriority[] {
  const loaded = tryLoadDefaultConfig();

  if (!loaded) {
    return FALLBACK_PRIORITY;
  }

  const priority = loaded.config.governance?.version_selection_priority;

  if (!Array.isArray(priority) || priority.length === 0) {
    return FALLBACK_PRIORITY;
  }

  return priority as VersionSelectionPriority[];
}

export function getGovernanceOverrideMode(): GovernanceOverrideMode {
  const loaded = tryLoadDefaultConfig();

  if (!loaded) {
    return FALLBACK_OVERRIDE_MODE;
  }

  const mode = loaded.config.governance?.override_mode;

  if (mode === "disable") {
    return "disable";
  }

  return "allow";
}
