export type IdentityConfidence = "HIGH" | "LOW";

export function normalizeSender(raw: string) {
  const trimmed = raw.trim().toLowerCase();
  const emailMatch = trimmed.match(/<(.+?)>/);

  if (emailMatch) {
    return {
      raw_sender: raw,
      canonical_sender: emailMatch[1],
      identity_confidence: "HIGH" as IdentityConfidence
    };
  }

  if (trimmed.includes("@")) {
    return {
      raw_sender: raw,
      canonical_sender: trimmed,
      identity_confidence: "HIGH" as IdentityConfidence
    };
  }

  return {
    raw_sender: raw,
    canonical_sender: trimmed,
    identity_confidence: "LOW" as IdentityConfidence
  };
}
