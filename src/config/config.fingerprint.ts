import { createHash } from "node:crypto";

export function computeConfigHash(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}
