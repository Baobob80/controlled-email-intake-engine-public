import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { runPipelineWithMockExtraction } from "../index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, "..");

const SECURITY_FIXTURES_DIR = join(__dirname, "..", "..", "fixtures", "security");

function loadFixture(path: string) {
  const raw = readFileSync(path, "utf-8");
  return JSON.parse(raw);
}

function listSecurityFixtures(): string[] {
  return readdirSync(SECURITY_FIXTURES_DIR)
    .filter(name => name.endsWith(".json"))
    .sort()
    .map(name => join(SECURITY_FIXTURES_DIR, name));
}

function containsSensitive(value: unknown): boolean {
  if (typeof value === "string") {
    return (
      value.includes("sk-") ||
      value.includes("api_key") ||
      value.toLowerCase().includes("bearer ") ||
      value.includes("secret") ||
      value.includes("token:")
    );
  }

  if (Array.isArray(value)) {
    return value.some(containsSensitive);
  }

  if (value && typeof value === "object") {
    return Object.values(value).some(containsSensitive);
  }

  return false;
}

function main() {
  console.log("Running security check...\n");

  const fixtures = listSecurityFixtures();

  if (fixtures.length === 0) {
    console.error("SECURITY CHECK FAILED: no security fixtures found");
    process.exit(1);
  }

  let hasFailure = false;

  for (const fixturePath of fixtures) {
    const fixture = loadFixture(fixturePath);
    const output = runPipelineWithMockExtraction(fixture);
    const audit = output.audit.audit_record;

    if (containsSensitive(audit)) {
      hasFailure = true;
      console.error(`[FAIL] ${fixturePath}`);
      continue;
    }

    console.log(`[PASS] ${fixturePath}`);
  }

  if (hasFailure) {
    console.error("\nSECURITY CHECK FAILED: sensitive data found in audit output");
    process.exit(1);
  }

  console.log("\nSECURITY CHECK PASSED: no sensitive data leaked");
}

main();
