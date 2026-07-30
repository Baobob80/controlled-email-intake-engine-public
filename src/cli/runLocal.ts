import { readFileSync } from "node:fs";
import { assertValidInput } from "../validation/inputValidator.js";
import { runPipelineWithMockExtraction } from "../index.js";

const arg = process.argv[2];

if (!arg) {
  console.error("Usage: npm run local -- <path-to-input.json>");
  process.exit(1);
}

const inputRaw = JSON.parse(readFileSync(arg, "utf8"));
assertValidInput(inputRaw);

const out = runPipelineWithMockExtraction(inputRaw);
console.log(JSON.stringify(out, null, 2));