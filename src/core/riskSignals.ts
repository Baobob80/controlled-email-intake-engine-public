import type { RiskSignal, OverallSeverity, SignalSeverity } from "../types/contracts.js";

const SEVERITY_RANK: Record<SignalSeverity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4
};

export function computeOverallSeverity(signals: RiskSignal[]): OverallSeverity {
  if (signals.length === 0) return "low"; // low-risk default when no signals
  const max = Math.max(...signals.map(s => SEVERITY_RANK[s.severity]));
  if (max === 4) return "critical";
  if (max === 3) return "high";
  if (max === 2) return "medium";
  return "low";
}