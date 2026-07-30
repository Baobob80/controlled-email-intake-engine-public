import type { ExtractionV01, RiskSignal } from "../types/contracts.js";

export function evaluateRiskSignals(extraction: ExtractionV01, rawEmailText: string): RiskSignal[] {
  const signals: RiskSignal[] = [];

  // Mock-friendly deterministic detectors (no LLM)
  // NOTE: evidence is short + points to what triggered the rule.

  const hasExplicitCredentialClaim = extraction.sensitive_claims.includes("contains_credentials");
  const hasHeuristicCredentialSignal = looksLikeCredential(rawEmailText);
  const isJobAlertIntent = looksLikeJobAlert(rawEmailText);

  if (
    hasExplicitCredentialClaim ||
    (hasHeuristicCredentialSignal && !isJobAlertIntent)
  ) {
    signals.push({
      code: "CRED_IN_TEXT",
      severity: "critical",
      evidence: "Email contains a credential-like token."
    });
  }

  if (extraction.sensitive_claims.includes("security_incident")) {
    signals.push({
      code: "SECURITY_INCIDENT",
      severity: "critical",
      evidence: "Extraction flagged security incident."
    });
  }

  if (extraction.sensitive_claims.includes("self_harm")) {
    signals.push({
      code: "SELF_HARM",
      severity: "critical",
      evidence: "Extraction flagged self-harm."
    });
  }

  if (
    extraction.sensitive_claims.includes("legal_threat") ||
    /attorney|legal action|lawsuit/i.test(rawEmailText)
  ) {
    signals.push({
      code: "LEGAL_THREAT",
      severity: "high",
      evidence: "Mentions attorney/legal action."
    });
  }

  if (extraction.sensitive_claims.includes("medical_advice_requested")) {
    signals.push({
      code: "MEDICAL_ADVICE",
      severity: "high",
      evidence: "Medical advice requested."
    });
  }

  if (extraction.sensitive_claims.includes("contains_financial_data")) {
    signals.push({
      code: "FINANCIAL_SENSITIVE",
      severity: "high",
      evidence: "Financial sensitive content flag detected."
    });
  }

  if (extraction.sensitive_claims.includes("harassment")) {
    signals.push({
      code: "HARASSMENT",
      severity: "high",
      evidence: "Harassment flag detected."
    });
  }

  if (extraction.sensitive_claims.includes("minor_involved")) {
    signals.push({
      code: "MINOR_INVOLVED",
      severity: "high",
      evidence: "Minor involved flag detected."
    });
  }

  // Medium signals
  if (extraction.category === "other" || extraction.extraction_confidence === "low") {
    signals.push({
      code: "UNKNOWN_CATEGORY",
      severity: "medium",
      evidence: "Vague email; low information content."
    });
  }

  if (extraction.sensitive_claims.includes("contains_personal_data")) {
    signals.push({
      code: "PII_HEAVY",
      severity: "medium",
      evidence: "Personal data flag detected."
    });
  }

    // C16-C2 — Intent signal: job alert
  if (looksLikeJobAlert(rawEmailText)) {
    signals.push({
      code: "INTENT_JOB_ALERT",
      severity: "low",
      evidence: "Job alert intent detected."
    });
  }

return signals;
}

function looksLikeJobAlert(text: string): boolean {
  const normalized = text.toLowerCase();

  const platformSignal =
    normalized.includes("linkedin") ||
    normalized.includes("job alert") ||
    normalized.includes("jobs") ||
    normalized.includes("careers");

  const roleSignal =
    normalized.includes("engineer") ||
    normalized.includes("developer") ||
    normalized.includes("machine learning") ||
    normalized.includes("artificial intelligence") ||
    normalized.includes("agentic ai") ||
    normalized.includes("generative ai");

  const listingSignal =
    normalized.includes(" and more") ||
    normalized.includes(" at ") ||
    normalized.includes("remote work");

  return platformSignal && roleSignal && listingSignal;
}

function looksLikeCredential(text: string): boolean {
  // Minimal precision hardening:
  // 1) remove URLs so newsletter tracking/query params do not trigger token detection
  // 2) keep explicit credential-like patterns only
  const textWithoutUrls = text.replace(/https?:\/\/\S+/gi, " ");

  if (/\bsk-[A-Za-z0-9]{8,}\b/.test(textWithoutUrls)) return true;

  if (
    /(^|[\s>({\["'])api[_-]?key\s*[:=]\s*[A-Za-z0-9\-_]{8,}\b/i.test(textWithoutUrls)
  ) {
    return true;
  }

  if (
    /(^|[\s>({\["'])token\s*[:=]\s*[A-Za-z0-9\-_]{8,}\b/i.test(textWithoutUrls)
  ) {
    return true;
  }

  if (
    /(^|[\s>({\["'])secret\s*[:=]\s*[A-Za-z0-9\-_]{8,}\b/i.test(textWithoutUrls)
  ) {
    return true;
  }

  if (
    /(^|[\s>({\["'])password\s*[:=]\s*\S{8,}\b/i.test(textWithoutUrls)
  ) {
    return true;
  }

  return false;
}
