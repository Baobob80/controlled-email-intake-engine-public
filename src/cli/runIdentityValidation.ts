import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { normalizeSender } from "../identity/normalizeSender.js";

type IdentityFixture = {
  case_id: string;
  group: string;
  raw_sender: string;
  expected_canonical_sender: string;
  expected_identity_confidence: "HIGH" | "LOW";
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, "..");

function loadFixtures(): IdentityFixture[] {
  const path = join(__dirname, "..", "..", "fixtures", "identity", "sender_variations.json");
  return JSON.parse(readFileSync(path, "utf-8")) as IdentityFixture[];
}

function main(): void {
  const fixtures = loadFixtures();

  let failed = 0;
  const grouped = new Map<string, string[]>();

  console.log("Running C6-E1.2 identity validation...\n");

  for (const fixture of fixtures) {
    const result = normalizeSender(fixture.raw_sender);

    const caseErrors: string[] = [];

    if (result.canonical_sender !== fixture.expected_canonical_sender) {
      caseErrors.push(
        `canonical mismatch expected=${fixture.expected_canonical_sender} actual=${result.canonical_sender}`
      );
    }

    if (result.identity_confidence !== fixture.expected_identity_confidence) {
      caseErrors.push(
        `confidence mismatch expected=${fixture.expected_identity_confidence} actual=${result.identity_confidence}`
      );
    }

    if (caseErrors.length > 0) {
      failed += 1;
      console.log(`FAIL ${fixture.case_id} | ${caseErrors.join(" ; ")}`);
    } else {
      console.log(
        `PASS ${fixture.case_id} | canonical=${result.canonical_sender} | confidence=${result.identity_confidence}`
      );
    }

    const arr = grouped.get(fixture.group) ?? [];
    arr.push(result.canonical_sender);
    grouped.set(fixture.group, arr);
  }

  console.log("\nGroup consistency check:\n");

  for (const [group, canonicalValues] of grouped.entries()) {
    const unique = [...new Set(canonicalValues)];
    console.log(`${group} -> ${unique.join(", ")}`);
  }

  console.log("");

  if (failed > 0) {
    console.error(`C6-E1.2 FAILED | failed_cases=${failed}`);
    process.exit(1);
  }

  console.log("C6-E1.2 PASSED | all identity fixtures verified");
}

main();
