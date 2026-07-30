import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

import { runPipelineWithMockExtraction } from "../index.js";

type GoldenGovernanceTrace = {
  rule_source: string;
  effective_priority: string[];
  winning_rule: string | null;
  winning_rule_index: number;
};

type GoldenVersionTrace = {
  constraintId: string;
  selectedVersion: string | null;
  evaluatedVersions: string[];
  reason: string | null;
  governance_trace: GoldenGovernanceTrace | null;
};

type GoldenHit = {
  constraintId: string;
  policyCode: string;
  outcome: string;
  reasonCode: string;
};

type GoldenSnapshot = {
  fixture: string;
  constraint_evaluation: {
    status: string;
    hits: GoldenHit[];
    precedence: {
      ordered_outcomes: string[];
      winning_outcome: string | null;
      winning_reason: string | null;
    } | null;
    version_trace: GoldenVersionTrace[];
    governance_trace: GoldenGovernanceTrace | null;
  };
  audit: {
    contract_version: string | null;
    config_provenance: {
      config_version: string | null;
      config_hash: string | null;
    } | null;
  };
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, "..");

const FIXTURES_DIR = join(__dirname, "..", "..", "fixtures", "demo");
const GOLDEN_DIR = join(__dirname, "..", "..", "fixtures", "expected", "golden");

function stableStringify(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function loadJson(path: string): any {
  return JSON.parse(readFileSync(path, "utf-8"));
}

function getFixtureFiles(): string[] {
  return readdirSync(FIXTURES_DIR)
    .filter(name => name.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));
}

function buildGoldenPath(fixtureName: string): string {
  const base = basename(fixtureName, ".json");
  return join(GOLDEN_DIR, `${base}.golden.json`);
}

function normalizeGovernanceTrace(trace: any): GoldenGovernanceTrace | null {
  if (!trace || typeof trace !== "object") {
    return null;
  }

  return {
    rule_source: trace.rule_source ?? null,
    effective_priority: Array.isArray(trace.effective_priority)
      ? [...trace.effective_priority]
      : [],
    winning_rule: trace.winning_rule ?? null,
    winning_rule_index:
      typeof trace.winning_rule_index === "number" ? trace.winning_rule_index : -1
  };
}

function extractGoldenSnapshot(fixtureName: string, pipelineOutput: any): GoldenSnapshot {
  const auditRecord = pipelineOutput?.audit?.audit_record ?? {};
  const constraintEvaluation = auditRecord?.constraint_evaluation ?? {};
  const precedence = constraintEvaluation?.precedence ?? null;
  const versionTrace = Array.isArray(constraintEvaluation?.version_trace)
    ? constraintEvaluation.version_trace
    : [];

  const rawHits = Array.isArray(constraintEvaluation?.hits)
    ? constraintEvaluation.hits
    : [];

  const seen = new Set<string>();

  const hits: GoldenHit[] = [];

  for (const hit of rawHits) {
    const key = `${hit.constraintId}|${hit.policyCode}|${hit.outcome}|${hit.reasonCode}`;

    if (seen.has(key)) continue;
    seen.add(key);

    hits.push({
      constraintId: hit.constraintId ?? "",
      policyCode: hit.policyCode ?? "",
      outcome: hit.outcome ?? "",
      reasonCode: hit.reasonCode ?? ""
    });
  }

  const normalizedVersionTrace: GoldenVersionTrace[] = versionTrace.map((item: any) => ({
    constraintId: item.constraintId ?? "",
    selectedVersion: item.selectedVersion ?? null,
    evaluatedVersions: Array.isArray(item.evaluatedVersions)
      ? [...item.evaluatedVersions]
      : [],
    reason: item.reason ?? null,
    governance_trace: normalizeGovernanceTrace(item.governance_trace)
  }));

  return {
    fixture: fixtureName,
    constraint_evaluation: {
      status: constraintEvaluation?.status ?? "unknown",
      hits,
      precedence: precedence
        ? {
            ordered_outcomes: Array.isArray(precedence.ordered_outcomes)
              ? [...precedence.ordered_outcomes]
              : [],
            winning_outcome: precedence.winning_outcome ?? null,
            winning_reason: precedence.winning_reason ?? null
          }
        : null,
      version_trace: normalizedVersionTrace,
      governance_trace: normalizeGovernanceTrace(constraintEvaluation?.governance_trace)
    },
    audit: {
      contract_version: auditRecord?.contract_version ?? null,
      config_provenance: auditRecord?.config_provenance
        ? {
            config_version: auditRecord.config_provenance.config_version ?? null,
            config_hash: auditRecord.config_provenance.config_hash ?? null
          }
        : null
    }
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function formatPath(path: string): string {
  return path === "" ? "<root>" : path;
}

function diffValues(actual: unknown, expected: unknown, path = ""): string[] {
  if (actual === expected) {
    return [];
  }

  if (Array.isArray(actual) && Array.isArray(expected)) {
    const diffs: string[] = [];

    if (actual.length !== expected.length) {
      diffs.push(
        `${formatPath(path)} length mismatch: actual=${actual.length} expected=${expected.length}`
      );
    }

    const maxLength = Math.max(actual.length, expected.length);
    for (let i = 0; i < maxLength; i += 1) {
      const childPath = `${path}[${i}]`;

      if (i >= actual.length) {
        diffs.push(`${formatPath(childPath)} missing in actual; expected=${JSON.stringify(expected[i])}`);
        continue;
      }

      if (i >= expected.length) {
        diffs.push(`${formatPath(childPath)} unexpected in actual; actual=${JSON.stringify(actual[i])}`);
        continue;
      }

      diffs.push(...diffValues(actual[i], expected[i], childPath));
    }

    return diffs;
  }

  if (isPlainObject(actual) && isPlainObject(expected)) {
    const diffs: string[] = [];
    const keys = Array.from(new Set([...Object.keys(actual), ...Object.keys(expected)])).sort();

    for (const key of keys) {
      const childPath = path ? `${path}.${key}` : key;
      const actualHasKey = Object.prototype.hasOwnProperty.call(actual, key);
      const expectedHasKey = Object.prototype.hasOwnProperty.call(expected, key);

      if (!actualHasKey) {
        diffs.push(`${formatPath(childPath)} missing in actual; expected=${JSON.stringify(expected[key])}`);
        continue;
      }

      if (!expectedHasKey) {
        diffs.push(`${formatPath(childPath)} unexpected in actual; actual=${JSON.stringify(actual[key])}`);
        continue;
      }

      diffs.push(...diffValues(actual[key], expected[key], childPath));
    }

    return diffs;
  }

  return [
    `${formatPath(path)} mismatch: actual=${JSON.stringify(actual)} expected=${JSON.stringify(expected)}`
  ];
}

function compareGolden(actual: GoldenSnapshot, expected: GoldenSnapshot): string[] {
  return diffValues(actual, expected);
}

function main() {
  const shouldWrite = process.argv.includes("--write");

  mkdirSync(GOLDEN_DIR, { recursive: true });

  const fixtureFiles = getFixtureFiles();

  if (fixtureFiles.length === 0) {
    console.error("No demo fixtures found.");
    process.exit(1);
  }

  let hasFailures = false;

  console.log("Running golden verification...\n");

  for (const fixtureFile of fixtureFiles) {
    const fixturePath = join(FIXTURES_DIR, fixtureFile);
    const fixture = loadJson(fixturePath);

    const pipelineOutput = runPipelineWithMockExtraction(fixture);
    const actualGolden = extractGoldenSnapshot(fixtureFile, pipelineOutput);

    const goldenPath = buildGoldenPath(fixtureFile);

    if (shouldWrite) {
      writeFileSync(goldenPath, `${stableStringify(actualGolden)}\n`, "utf-8");
      console.log(`[WRITE] ${goldenPath}`);
      continue;
    }

    if (!existsSync(goldenPath)) {
      hasFailures = true;
      console.error(`[MISSING] ${goldenPath}`);
      continue;
    }

    const expectedGolden = loadJson(goldenPath) as GoldenSnapshot;
    const diffs = compareGolden(actualGolden, expectedGolden);

    if (diffs.length > 0) {
      hasFailures = true;
      console.error(`[FAIL] ${fixtureFile}`);
      for (const diff of diffs) {
        console.error(`  - ${diff}`);
      }
      continue;
    }

    console.log(`[PASS] ${fixtureFile}`);
  }

  if (shouldWrite) {
    console.log("\nGolden snapshots written.");
    return;
  }

  if (hasFailures) {
    console.error("\nGolden verification failed.");
    process.exit(1);
  }

  console.log("\nGolden verification passed.");
}

main();
