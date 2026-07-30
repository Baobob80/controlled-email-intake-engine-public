import type { AwarenessQualityV01 } from "../../types/contracts.js";

export function deriveAwarenessAlerts(
  awarenessQuality: AwarenessQualityV01
): string[] {
  const awareness_alerts: string[] = [];

  if (awarenessQuality.explanation_strength === "weak") {
    awareness_alerts.push("LOW_EXPLANATION_STRENGTH");
  }

  if (awarenessQuality.signal_alignment === "partial") {
    awareness_alerts.push("PARTIAL_SIGNAL_ALIGNMENT");
  }

  if (awarenessQuality.completeness !== "complete") {
    awareness_alerts.push("MISSING_AWARENESS_CONTEXT");
  }

  return awareness_alerts;
}
