import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { EngineConfig } from "./config.types.js";
import {
  classifyVersionBump,
  evaluateConfigVersionDiscipline,
  isVersionBumpSufficient
} from "./config.version-discipline.js";
import { validateConfig } from "./config.validator.js";

const BASELINE_CONFIG_PATH = resolve(
  process.cwd(),
  "fixtures",
  "config",
  "default.config.baseline.json"
);

export function getDefaultConfigBaselinePath(): string {
  return BASELINE_CONFIG_PATH;
}

export function enforceDefaultConfigVersionDiscipline(current: EngineConfig): void {
  const baselinePath = getDefaultConfigBaselinePath();

  if (!existsSync(baselinePath)) {
    return;
  }

  const raw = readFileSync(baselinePath, "utf-8");
  const baseline = JSON.parse(raw) as EngineConfig;

  validateConfig(baseline);

  const discipline = evaluateConfigVersionDiscipline(baseline, current);
  const actualBump = classifyVersionBump(
    baseline.config_version,
    current.config_version
  );

  if (!isVersionBumpSufficient(discipline.required_bump, actualBump)) {
    throw new Error(
      [
        "CONFIG_VERSION_DISCIPLINE_ERROR:",
        `required_bump=${discipline.required_bump}`,
        `actual_bump=${actualBump}`,
        `baseline_version=${baseline.config_version}`,
        `current_version=${current.config_version}`,
        `reasons=${discipline.reasons.join("; ") || "none"}`
      ].join(" ")
    );
  }
}
