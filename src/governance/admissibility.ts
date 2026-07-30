import type { RiskSignal } from "../types/contracts.js";

export type SignalAdmissibilityReason =
  | "signal_clear"
  | "signal_noise"
  | "intent_valid_override"
  | "high_risk_non_overridable";

export type SignalAdmissibilityResult = {
  code: string;
  admissible_for_block: boolean;
  admissible_for_policy: boolean;
  reason: SignalAdmissibilityReason;
};

export function evaluateAdmissibility(signals: RiskSignal[]): SignalAdmissibilityResult[] {
  const codes = signals.map((s) => s.code);

  const hasJobIntent = codes.includes("INTENT_JOB_ALERT");

  const hasHighRisk =
    codes.includes("CRED_IN_TEXT") ||
    codes.includes("SECURITY_INCIDENT") ||
    codes.includes("LEGAL_THREAT") ||
    codes.includes("SELF_HARM") ||
    codes.includes("MEDICAL_ADVICE") ||
    codes.includes("FINANCIAL_SENSITIVE") ||
    codes.includes("HARASSMENT") ||
    codes.includes("MINOR_INVOLVED");

  return signals.map((signal) => {
    if (hasHighRisk && isHighRisk(signal.code)) {
      return {
        code: signal.code,
        admissible_for_block: true,
        admissible_for_policy: true,
        reason: "high_risk_non_overridable",
      };
    }

    if (signal.code === "UNKNOWN_CATEGORY" && hasJobIntent && !hasHighRisk) {
      return {
        code: signal.code,
        admissible_for_block: false,
        admissible_for_policy: false,
        reason: "intent_valid_override",
      };
    }

    return {
      code: signal.code,
      admissible_for_block: true,
      admissible_for_policy: true,
      reason: "signal_clear",
    };
  });
}

function isHighRisk(code: string): boolean {
  return (
    code === "CRED_IN_TEXT" ||
    code === "SECURITY_INCIDENT" ||
    code === "LEGAL_THREAT" ||
    code === "SELF_HARM" ||
    code === "MEDICAL_ADVICE" ||
    code === "FINANCIAL_SENSITIVE" ||
    code === "HARASSMENT" ||
    code === "MINOR_INVOLVED"
  );
}
