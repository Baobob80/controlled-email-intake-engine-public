export function deriveGovernanceVisibility(input: {
  awarenessAlerts: string[];
  escalationRequired: boolean;
}) {
  return {
    escalation_visible: input.awarenessAlerts.length > 0,
    escalation_count: input.awarenessAlerts.length,
    escalation_active: input.escalationRequired
  };
}
