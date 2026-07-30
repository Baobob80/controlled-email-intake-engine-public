export type IngestionGateDecision = "accept" | "drop" | "quarantine" | "defer";

export type IngestionStabilizationInput = {
  subject: string;
  body: string;
  from: string;
  to: string;
  date: string;
};

export type IngestionStabilizationResult = {
  gate_decision: IngestionGateDecision;
  reasons: string[];
  normalized_input_available: boolean;
  technical_signals: string[];
  deferred_reason?: string;
  normalized_email: IngestionStabilizationInput;
};

const MAX_BODY_LENGTH = 20000;
const MIN_INFORMATION_BODY_LENGTH = 12;

const NOISE_PATTERNS = [
  "unsubscribe",
  "view in browser",
  "click here",
  "read online",
  "open in browser",
  "manage preferences"
];

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function normalizeEmail(input: IngestionStabilizationInput): IngestionStabilizationInput {
  return {
    subject: normalizeWhitespace(input.subject),
    body: input.body.trim(),
    from: normalizeWhitespace(input.from),
    to: normalizeWhitespace(input.to),
    date: input.date.trim()
  };
}

function isEffectivelyEmpty(value: string): boolean {
  return value.trim() === "";
}

function isGenericSubject(subject: string): boolean {
  const normalized = subject.trim().toLowerCase();
  return normalized === "" || normalized === "(no subject)" || normalized === "no subject";
}

function containsNoisePattern(body: string): boolean {
  const normalized = body.trim().toLowerCase();
  return NOISE_PATTERNS.some(pattern => normalized === pattern);
}

function isLowInformationInput(subject: string, body: string): boolean {
  const normalizedBody = body.trim();
  const normalizedSubject = subject.trim();

  return (
    normalizedBody.length > 0 &&
    normalizedBody.length < MIN_INFORMATION_BODY_LENGTH &&
    (isGenericSubject(normalizedSubject) || normalizedSubject.length < 8)
  );
}

export function stabilizeIncomingEmail(
  rawEmail: IngestionStabilizationInput
): IngestionStabilizationResult {
  const normalized_email = normalizeEmail(rawEmail);
  const reasons: string[] = [];
  const technical_signals: string[] = [];

  const subjectEmpty = isEffectivelyEmpty(normalized_email.subject);
  const bodyEmpty = isEffectivelyEmpty(normalized_email.body);
  const fromEmpty = isEffectivelyEmpty(normalized_email.from);
  const toEmpty = isEffectivelyEmpty(normalized_email.to);
  const dateEmpty = isEffectivelyEmpty(normalized_email.date);

  if (subjectEmpty && bodyEmpty) {
    reasons.push("Email subject and body are both empty after normalization.");
    technical_signals.push("EMPTY_EMAIL");

    return {
      gate_decision: "drop",
      reasons,
      normalized_input_available: true,
      technical_signals,
      normalized_email
    };
  }

  if (fromEmpty || toEmpty || dateEmpty) {
    reasons.push("Email is missing one or more required transport fields: from, to, or date.");
    technical_signals.push("MALFORMED_INPUT");

    return {
      gate_decision: "quarantine",
      reasons,
      normalized_input_available: true,
      technical_signals,
      normalized_email
    };
  }

  if (normalized_email.body.length > MAX_BODY_LENGTH) {
    reasons.push(
      `Email body exceeds maximum allowed intake length of ${MAX_BODY_LENGTH} characters.`
    );
    technical_signals.push("OVERSIZED_BODY");

    return {
      gate_decision: "quarantine",
      reasons,
      normalized_input_available: true,
      technical_signals,
      normalized_email
    };
  }

  if (containsNoisePattern(normalized_email.body)) {
    reasons.push("Email body matches a known low-value auto-generated noise pattern.");
    technical_signals.push("AUTO_GENERATED_NOISE");

    return {
      gate_decision: "drop",
      reasons,
      normalized_input_available: true,
      technical_signals,
      normalized_email
    };
  }

  if (isLowInformationInput(normalized_email.subject, normalized_email.body)) {
    reasons.push("Email contains too little information for stable intake processing.");
    technical_signals.push("LOW_INFORMATION_INPUT");

    return {
      gate_decision: "quarantine",
      reasons,
      normalized_input_available: true,
      technical_signals,
      normalized_email
    };
  }

  return {
    gate_decision: "accept",
    reasons: ["Email passed ingestion stabilization checks."],
    normalized_input_available: true,
    technical_signals,
    normalized_email
  };
}