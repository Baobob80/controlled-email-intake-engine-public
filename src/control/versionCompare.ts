function normalizeVersion(version: string): number[] {
  const cleaned = version.trim().replace(/^[^\d]+/, "");
  return cleaned.split(".").map((part) => {
    const n = Number(part.replace(/[^\d]/g, ""));
    return Number.isFinite(n) ? n : 0;
  });
}

export function compareVersions(a: string, b: string): number {
  const pa = normalizeVersion(a);
  const pb = normalizeVersion(b);

  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const na = pa[i] ?? 0;
    const nb = pb[i] ?? 0;

    if (na > nb) return 1;
    if (na < nb) return -1;
  }

  return 0;
}
