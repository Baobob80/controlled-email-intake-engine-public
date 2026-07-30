import { normalizeSender } from "../../identity/normalizeSender.js";

/**
 * C6-E1.3 — canonical identity adapter
 *
 * Purpose:
 * replace weak sender normalization with canonical sender
 * without breaking existing ledger structure
 */
export function getCanonicalSender(sender?: string | null): string {
  if (!sender) return "unknown@unknown";

  const result = normalizeSender(sender);

  return result.canonical_sender || "unknown@unknown";
}
