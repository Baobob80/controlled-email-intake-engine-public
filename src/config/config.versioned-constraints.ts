import { tryLoadDefaultConfig } from "./config.loader.js";
import type { VersionedConstraintDefinitionsConfig } from "./config.types.js";

export function getVersionedConstraintDefinitionsFromConfig(): VersionedConstraintDefinitionsConfig | null {
  const loaded = tryLoadDefaultConfig();

  if (!loaded) {
    return null;
  }

  return loaded.config.versioned_constraint_definitions ?? null;
}
