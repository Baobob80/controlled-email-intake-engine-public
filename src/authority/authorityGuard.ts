export function guardAuthority(signals: unknown[]) {
  if (!Array.isArray(signals)) {
    throw new Error("AUTHORITY VIOLATION: signals missing");
  }
  return true;
}
