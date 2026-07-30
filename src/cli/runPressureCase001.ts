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

const fixturePath = path.resolve(
  "fixtures/pressure/pressure_case_001_contradictory_admissibility.json"
);

const raw = fs.readFileSync(fixturePath, "utf8");

const fixture = JSON.parse(raw);

console.log("\n=== PRESSURE CASE 001 ===\n");

const awareness_quality = deriveAwarenessQuality({
  admissibility: fixture.admissibility,
  signals: fixture.signals
});

const awareness_alerts = deriveAwarenessAlerts(awareness_quality);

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

const output = {
  awareness_quality,
  awareness_alerts,
  awareness_escalation,
  governance_visibility,
  governance_health,
  governance_stability,
  governance_confidence,
  governance_coherence
};

console.log(
  JSON.stringify(output, null, 2)
);

console.log("\n=== END PRESSURE CASE 001 ===\n");
