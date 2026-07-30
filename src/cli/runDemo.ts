import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { loadPoliciesFromFixtures } from "../policy/policy-loader.js";
import { validatePolicyRegistry } from "../policy/policy-registry-validator.js";
import { buildPolicyRegistry } from "../policy/policy-registry.js";
import { resolveRelevantPolicies } from "../policy/resolveRelevantPolicies.js";
import { evaluatePolicies } from "../policy/policy-evaluator.js";
import { runPipelineWithMockExtraction } from "../index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, "..");

function loadFixture(name: string) {
  const path = join(__dirname, "..", "..", "fixtures", "demo", name);
  const raw = readFileSync(path, "utf-8");
  return JSON.parse(raw);
}

function main() {
  console.log("Running Controlled Email Intake Engine demo...\n");

  const fixture = loadFixture("fixture_02_credentials.json");

  console.log("Loaded fixture:");
  console.log(JSON.stringify(fixture, null, 2));
  console.log("\n");

  const policies = loadPoliciesFromFixtures();
  validatePolicyRegistry(policies);

  const registry = buildPolicyRegistry(policies);

  console.log("Policy registry loaded.");
  console.log(`Active policies: ${Object.keys(registry.active_by_id).length}`);
  console.log("\n");

  const pipelineOutput = runPipelineWithMockExtraction(fixture);

  console.log("Pipeline OutputV05:");
  console.log(JSON.stringify(pipelineOutput, null, 2));
  console.log("\n");

  const resolvedPolicies = resolveRelevantPolicies(
    pipelineOutput.ai_assessment.risk.signals
  );

  console.log("Legacy policy_reference output:");
  console.log(JSON.stringify(resolvedPolicies.policy_refs, null, 2));
  console.log("\n");

  console.log("Relevant policy objects count:");
  console.log(resolvedPolicies.policy_objects.length);
  console.log("\n");

  const policyEvaluation = evaluatePolicies(
    resolvedPolicies.policy_objects,
    {
      signal_codes: pipelineOutput.ai_assessment.risk.signals.map(signal => signal.code)
    }
  );

  console.log("Internal policy evaluation summary:");
  console.log(JSON.stringify(policyEvaluation, null, 2));
}

main();