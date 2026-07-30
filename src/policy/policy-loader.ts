import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { PolicyObject } from "../types/policy.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, "..");

function loadPolicyFile(filePath: string): PolicyObject {
  const raw = readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as PolicyObject;
}

export function loadPoliciesFromFixtures(): PolicyObject[] {
  const fixturesDir = join(__dirname, "..", "..", "fixtures", "policies");

  const files = [
    "credential-handling.policy.json",
    "pii-review.policy.json",
    "security-incident.policy.json",
  ];

  return files.map(file => loadPolicyFile(join(fixturesDir, file)));
}