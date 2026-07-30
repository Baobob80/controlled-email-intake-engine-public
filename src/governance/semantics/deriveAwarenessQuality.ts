import type {
  AwarenessQualityV01,
  RiskSignal
} from "../../types/contracts.js";

import type { SignalAdmissibilityResult } from "../admissibility.js";

export function deriveAwarenessQuality(input: {
  admissibility: SignalAdmissibilityResult[];
  signals: RiskSignal[];
}): AwarenessQualityV01 {
  return {
    completeness:
      input.admissibility.length > 0 &&
      input.signals.length > 0
        ? "complete"
        : input.signals.length > 0
        ? "partial"
        : "missing",

    signal_alignment:
      input.admissibility.some(a => a.admissible_for_policy)
        ? "aligned"
        : input.admissibility.length > 0
        ? "partial"
        : "unknown",

    explanation_strength:
      input.admissibility.length > 1 ? "strong" : "weak"
  };
}
