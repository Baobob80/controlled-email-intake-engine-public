export function deriveAwarenessEscalation(awarenessAlerts: string[]): {
  escalation_required: boolean;
  escalation_reason?: string;
} {
  return {
    escalation_required:
      awarenessAlerts.includes("LOW_EXPLANATION_STRENGTH") ||
      awarenessAlerts.includes("MISSING_AWARENESS_CONTEXT"),

    escalation_reason:
      awarenessAlerts.length > 0
        ? awarenessAlerts.join(", ")
        : undefined
  };
}
