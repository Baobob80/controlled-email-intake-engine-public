import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { EngineConfig } from "./config.types.js";
import { validateConfig } from "./config.validator.js";
import { enforceDefaultConfigVersionDiscipline } from "./config.version-discipline-enforcer.js";

export interface LoadedConfig {
  config: EngineConfig;
  raw: string;
  path: string;
}

export function loadConfig(path: string): LoadedConfig {
  const raw = readFileSync(path, "utf-8");
  const parsed = JSON.parse(raw) as EngineConfig;

  validateConfig(parsed);

  if (path === getDefaultConfigPath()) {
    enforceDefaultConfigVersionDiscipline(parsed);
  }

  return {
    config: parsed,
    raw,
    path
  };
}

export function getDefaultConfigPath(): string {
  return resolve(process.cwd(), "src", "config", "default.config.json");
}

export function loadDefaultConfig(): LoadedConfig {
  return loadConfig(getDefaultConfigPath());
}

export function tryLoadDefaultConfig(): LoadedConfig | null {
  const path = getDefaultConfigPath();

  if (!existsSync(path)) {
    return null;
  }

  return loadConfig(path);
}
