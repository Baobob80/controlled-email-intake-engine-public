import { assertValidOutputV06 } from "../validation/outputValidatorV06.js";

function buildV06Output() {
  return {
    output_version: "v0.6",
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
        rationale: ["v0.6 proof"]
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
        recommendation_basis: ["v0.6 proof"]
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
      contract_version: "v0.6",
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
          summary: "v0.6 proof",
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
            rationale: ["v0.6 proof"]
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
            recommendation_basis: ["v0.6 proof"]
          }
        },
        decision_trace: {
          signals_detected: [],
          rules_triggered: [],
          policies_referenced: [],
          recommendation_basis: ["v0.6 proof"]
        },
        human_decision: {
          status: "pending",
          reviewer: null,
          decision: null,
          notes: null
        },
        timestamp: "2026-04-27T12:00:00.000Z",
        contract_version: "v0.6",
        admissibility: []
      }
    }
  };
}

function main() {
  console.log("Running canonical proof v0.6...\n");

  let hasFailure = false;

  try {
    assertValidOutputV06(buildV06Output());
    console.log("[PASS] v0.6 output accepted by validator");
  } catch (err: any) {
    hasFailure = true;
    console.error(`[FAIL] v0.6 output rejected: ${err.message}`);
  }

  if (hasFailure) {
    console.error("\nV0.6 PROOF FAILED");
    process.exit(1);
  }

  console.log("\nV0.6 VALIDATION PASSED");
}

main();
