import { assertValidOutput } from "../validation/outputValidator.js";

function buildCanonicalOutput() {
  return {
    output_version: "v0.5",
    requires_human_approval: true,
    ai_assessment: {
      risk: {
        overall_severity: "low",
        signals: [],
        blocked: false,
        block_reasons: []
      },
      recommendation: {
        recommended_action: "manual_review",
        routing: "manual_review",
        rationale: ["canonical proof"]
      },
      draft_reply: {
        enabled: false,
        text: ""
      },
      policy_refs: [],
      decision_trace: {
        signals_detected: [],
        rules_triggered: [],
        policies_referenced: [],
        recommendation_basis: ["canonical proof"]
      }
    },
    human_decision: {
      status: "pending",
      reviewer: null,
      decision: null,
      notes: null
    },
    audit: {
      decision_source: "ai_pending_human",
      contract_version: "v0.5",
      audit_record: {
        record_type: "AI_AUDIT_RECORD",
        extraction: {
          extraction_version: "v0.1",
          category: "other",
          urgency: "low",
          entities: [],
          asks: [],
          deadlines: [],
          sensitive_claims: [],
          summary: "canonical proof",
          extraction_confidence: "high",
          missing_fields: []
        },
        signals: [],
        policy_reference: [],
        policy_evaluation: {
          evaluated_policies: [],
          projected_constraints: [],
          integrity_flags: []
        },
        ai_assessment: {
          risk: {
            overall_severity: "low",
            signals: [],
            blocked: false,
            block_reasons: []
          },
          recommendation: {
            recommended_action: "manual_review",
            routing: "manual_review",
            rationale: ["canonical proof"]
          },
          draft_reply: {
            enabled: false,
            text: ""
          },
          policy_refs: [],
          decision_trace: {
            signals_detected: [],
            rules_triggered: [],
            policies_referenced: [],
            recommendation_basis: ["canonical proof"]
          }
        },
        decision_trace: {
          signals_detected: [],
          rules_triggered: [],
          policies_referenced: [],
          recommendation_basis: ["canonical proof"]
        },
        human_decision: {
          status: "pending",
          reviewer: null,
          decision: null,
          notes: null
        },
        timestamp: "2026-04-21T12:00:00.000Z",
        contract_version: "v0.5"
      }
    }
  };
}

function buildNonCanonicalOutput() {
  const output = buildCanonicalOutput();
  output.audit.audit_record.contract_version = "v0.4";
  return output;
}

function main() {
  console.log("Running canonical proof...\n");

  let hasFailure = false;

  try {
    assertValidOutput(buildCanonicalOutput());
    console.log("[PASS] canonical v0.5 output accepted");
  } catch (err: any) {
    hasFailure = true;
    console.error(`[FAIL] canonical v0.5 output rejected: ${err.message}`);
  }

  try {
    assertValidOutput(buildNonCanonicalOutput());
    hasFailure = true;
    console.error("[FAIL] non-canonical v0.5 output was accepted");
  } catch (err: any) {
    if (err.message === "NON_CANONICAL_OUTPUT_DETECTED") {
      console.log("[PASS] non-canonical v0.5 output rejected");
    } else {
      hasFailure = true;
      console.error(`[FAIL] unexpected error for non-canonical output: ${err.message}`);
    }
  }

  if (hasFailure) {
    console.error("\nCANONICAL PROOF FAILED");
    process.exit(1);
  }

  console.log("\nCANONICAL PROOF PASSED");
}

main();

