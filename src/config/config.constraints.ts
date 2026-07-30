import { tryLoadDefaultConfig } from "./config.loader.js";
import type { ConstraintDefinitionsConfig } from "./config.types.js";

export function getConstraintDefinitionsFromConfig(): ConstraintDefinitionsConfig | null {
  const loaded = tryLoadDefaultConfig();

  if (!loaded) {
    return null;
  }

  return loaded.config.constraint_definitions ?? null;
}
