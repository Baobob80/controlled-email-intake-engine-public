import fs from "fs";
import path from "path";

import { deriveAwarenessQuality } from "../governance/semantics/deriveAwarenessQuality.js";
import { deriveAwarenessAlerts } from "../governance/semantics/deriveAwarenessAlerts.js";
import { deriveAwarenessEscalation } from "../governance/semantics/deriveAwarenessEscalation.js";
import { deriveGovernanceVisibility } from "../governance/semantics/deriveGovernanceVisibility.js";
import { deriveGovernanceHealth } from "../governance/semantics/deriveGovernanceHealth.js";
import { deriveGovernanceStability } from "../governance/semantics/deriveGovernanceStability.js";
import { deriveGovernanceConfidence } from "../governance/semantics/deriveGovernanceConfidence.js";
import { deriveGovernanceCoherence } from "../governance/semantics/deriveGovernanceCoherence.js";

type ExecutionReceipt = {
  step: number;
  function: string;
  implementation_ref: string;
  input_refs: string[];
  input_snapshot: unknown;
  output_ref: string;
  output_snapshot: unknown;
};

type PressureAuditArtifactV01 = {
  artifact_type: "PRESSURE_AUDIT_ARTIFACT";
  artifact_version: "v0.1";
  pressure_case: string;
  fixture_path: string;
  runner_path: string;
  non_authoritative: true;
  source_evidence: {
    signals: unknown[];
    admissibility: unknown[];
    expected_pressure_zones: unknown[];
  };
  execution_receipts: ExecutionReceipt[];
  semantic_outputs: {
    awareness_quality: unknown;
    awareness_alerts: unknown;
    awareness_escalation: unknown;
    governance_visibility: unknown;
    governance_health: unknown;
    governance_stability: unknown;
    governance_confidence: unknown;
    governance_coherence: unknown;
  };
};

const fixtureLocator =
  "fixtures/pressure/pressure_case_003_contradiction_visibility.json";

const runnerLocator =
  "src/cli/runPressureCase003AuditArtifact.ts";

const fixturePath = path.resolve(fixtureLocator);
const raw = fs.readFileSync(fixturePath, "utf8");
const fixture = JSON.parse(raw);

const awareness_quality = deriveAwarenessQuality({
  admissibility: fixture.admissibility,
  signals: fixture.signals
});

const awareness_alerts =
  deriveAwarenessAlerts(awareness_quality);

const awareness_escalation =
  deriveAwarenessEscalation(awareness_alerts);

const governance_visibility =
  deriveGovernanceVisibility({
    awarenessAlerts: awareness_alerts,
    escalationRequired:
      awareness_escalation.escalation_required
  });

const governance_health =
  deriveGovernanceHealth({
    escalationRequired:
      awareness_escalation.escalation_required,
    awarenessAlertCount:
      awareness_alerts.length
  });

const governance_stability =
  deriveGovernanceStability({
    escalationRequired:
      awareness_escalation.escalation_required,
    awarenessAlertCount:
      awareness_alerts.length
  });

const governance_confidence =
  deriveGovernanceConfidence({
    governanceStabilityStatus:
      governance_stability.status,
    governanceHealthStatus:
      governance_health.status,
    awarenessAlertCount:
      awareness_alerts.length
  });

const governance_coherence =
  deriveGovernanceCoherence({
    governanceHealthStatus:
      governance_health.status,
    governanceStabilityStatus:
      governance_stability.status,
    governanceConfidenceLevel:
      governance_confidence.level
  });

const semantic_outputs = {
  awareness_quality,
  awareness_alerts,
  awareness_escalation,
  governance_visibility,
  governance_health,
  governance_stability,
  governance_confidence,
  governance_coherence
};

const execution_receipts: ExecutionReceipt[] = [
  {
    step: 1,
    function: "deriveAwarenessQuality",
    implementation_ref:
      "src/governance/semantics/deriveAwarenessQuality.ts",
    input_refs: [
      "source_evidence.signals",
      "source_evidence.admissibility"
    ],
    input_snapshot: {
      admissibility: fixture.admissibility,
      signals: fixture.signals
    },
    output_ref:
      "semantic_outputs.awareness_quality",
    output_snapshot: awareness_quality
  },
  {
    step: 2,
    function: "deriveAwarenessAlerts",
    implementation_ref:
      "src/governance/semantics/deriveAwarenessAlerts.ts",
    input_refs: [
      "semantic_outputs.awareness_quality"
    ],
    input_snapshot: awareness_quality,
    output_ref:
      "semantic_outputs.awareness_alerts",
    output_snapshot: awareness_alerts
  },
  {
    step: 3,
    function: "deriveAwarenessEscalation",
    implementation_ref:
      "src/governance/semantics/deriveAwarenessEscalation.ts",
    input_refs: [
      "semantic_outputs.awareness_alerts"
    ],
    input_snapshot: awareness_alerts,
    output_ref:
      "semantic_outputs.awareness_escalation",
    output_snapshot: awareness_escalation
  },
  {
    step: 4,
    function: "deriveGovernanceVisibility",
    implementation_ref:
      "src/governance/semantics/deriveGovernanceVisibility.ts",
    input_refs: [
      "semantic_outputs.awareness_alerts",
      "semantic_outputs.awareness_escalation.escalation_required"
    ],
    input_snapshot: {
      awarenessAlerts: awareness_alerts,
      escalationRequired:
        awareness_escalation.escalation_required
    },
    output_ref:
      "semantic_outputs.governance_visibility",
    output_snapshot: governance_visibility
  },
  {
    step: 5,
    function: "deriveGovernanceHealth",
    implementation_ref:
      "src/governance/semantics/deriveGovernanceHealth.ts",
    input_refs: [
      "semantic_outputs.awareness_escalation.escalation_required",
      "semantic_outputs.awareness_alerts.length"
    ],
    input_snapshot: {
      escalationRequired:
        awareness_escalation.escalation_required,
      awarenessAlertCount:
        awareness_alerts.length
    },
    output_ref:
      "semantic_outputs.governance_health",
    output_snapshot: governance_health
  },
  {
    step: 6,
    function: "deriveGovernanceStability",
    implementation_ref:
      "src/governance/semantics/deriveGovernanceStability.ts",
    input_refs: [
      "semantic_outputs.awareness_escalation.escalation_required",
      "semantic_outputs.awareness_alerts.length"
    ],
    input_snapshot: {
      escalationRequired:
        awareness_escalation.escalation_required,
      awarenessAlertCount:
        awareness_alerts.length
    },
    output_ref:
      "semantic_outputs.governance_stability",
    output_snapshot: governance_stability
  },
  {
    step: 7,
    function: "deriveGovernanceConfidence",
    implementation_ref:
      "src/governance/semantics/deriveGovernanceConfidence.ts",
    input_refs: [
      "semantic_outputs.governance_stability.status",
      "semantic_outputs.governance_health.status",
      "semantic_outputs.awareness_alerts.length"
    ],
    input_snapshot: {
      governanceStabilityStatus:
        governance_stability.status,
      governanceHealthStatus:
        governance_health.status,
      awarenessAlertCount:
        awareness_alerts.length
    },
    output_ref:
      "semantic_outputs.governance_confidence",
    output_snapshot: governance_confidence
  },
  {
    step: 8,
    function: "deriveGovernanceCoherence",
    implementation_ref:
      "src/governance/semantics/deriveGovernanceCoherence.ts",
    input_refs: [
      "semantic_outputs.governance_health.status",
      "semantic_outputs.governance_stability.status",
      "semantic_outputs.governance_confidence.level"
    ],
    input_snapshot: {
      governanceHealthStatus:
        governance_health.status,
      governanceStabilityStatus:
        governance_stability.status,
      governanceConfidenceLevel:
        governance_confidence.level
    },
    output_ref:
      "semantic_outputs.governance_coherence",
    output_snapshot: governance_coherence
  }
];

const artifact: PressureAuditArtifactV01 = {
  artifact_type: "PRESSURE_AUDIT_ARTIFACT",
  artifact_version: "v0.1",
  pressure_case: fixture.pressure_case,
  fixture_path: fixtureLocator,
  runner_path: runnerLocator,
  non_authoritative: true,
  source_evidence: {
    signals: fixture.signals,
    admissibility: fixture.admissibility,
    expected_pressure_zones:
      fixture.expected_pressure_zones
  },
  execution_receipts,
  semantic_outputs
};

process.stdout.write(
  `${JSON.stringify(artifact, null, 2)}\n`
);
