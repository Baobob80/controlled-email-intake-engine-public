import type {
  EngineConfig,
  ConstraintConfig,
  PolicyConfig,
  ConstraintDefinitionsConfig,
  VersionedConstraintDefinitionsConfig
} from "./config.types.js";

export type ConfigVersionBump = "none" | "patch" | "minor" | "major";

type Semver = {
  major: number;
  minor: number;
  patch: number;
};

export type ConfigVersionDisciplineResult = {
  required_bump: ConfigVersionBump;
  reasons: string[];
};

const BUMP_RANK: Record<ConfigVersionBump, number> = {
  none: 0,
  patch: 1,
  minor: 2,
  major: 3
};

export function parseSemver(version: string): Semver {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)$/);

  if (!match) {
    throw new Error(
      `CONFIG_VERSION_DISCIPLINE_ERROR: Invalid semver "${version}". Expected X.Y.Z`
    );
  }

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3])
  };
}

export function compareSemver(a: string, b: string): number {
  const left = parseSemver(a);
  const right = parseSemver(b);

  if (left.major !== right.major) {
    return left.major - right.major;
  }

  if (left.minor !== right.minor) {
    return left.minor - right.minor;
  }

  return left.patch - right.patch;
}

export function classifyVersionBump(previous: string, current: string): ConfigVersionBump {
  const prev = parseSemver(previous);
  const next = parseSemver(current);

  if (
    prev.major === next.major &&
    prev.minor === next.minor &&
    prev.patch === next.patch
  ) {
    return "none";
  }

  if (
    prev.major === next.major &&
    prev.minor === next.minor &&
    next.patch > prev.patch
  ) {
    return "patch";
  }

  if (
    prev.major === next.major &&
    next.minor > prev.minor &&
    next.patch === 0
  ) {
    return "minor";
  }

  if (
    next.major > prev.major &&
    next.minor === 0 &&
    next.patch === 0
  ) {
    return "major";
  }

  throw new Error(
    `CONFIG_VERSION_DISCIPLINE_ERROR: Invalid version transition from ${previous} to ${current}`
  );
}

export function isVersionBumpSufficient(
  required: ConfigVersionBump,
  actual: ConfigVersionBump
): boolean {
  return BUMP_RANK[actual] >= BUMP_RANK[required];
}

export function evaluateConfigVersionDiscipline(
  previous: EngineConfig,
  current: EngineConfig
): ConfigVersionDisciplineResult {
  let required_bump: ConfigVersionBump = "none";
  const reasons: string[] = [];

  upgradeBumpIfNeeded(
    compareGovernance(previous.governance, current.governance),
    "governance changed",
    state => {
      required_bump = state.required_bump;
      reasons.push(...state.reasons);
    },
    required_bump
  );

  upgradeBumpIfNeeded(
    comparePolicies(previous.policies, current.policies),
    "policies changed",
    state => {
      required_bump = state.required_bump;
      reasons.push(...state.reasons);
    },
    required_bump
  );

  upgradeBumpIfNeeded(
    compareConstraints(previous.constraints, current.constraints),
    "constraints changed",
    state => {
      required_bump = state.required_bump;
      reasons.push(...state.reasons);
    },
    required_bump
  );

  upgradeBumpIfNeeded(
    compareConstraintDefinitions(
      previous.constraint_definitions ?? {},
      current.constraint_definitions ?? {}
    ),
    "constraint_definitions changed",
    state => {
      required_bump = state.required_bump;
      reasons.push(...state.reasons);
    },
    required_bump
  );

  upgradeBumpIfNeeded(
    compareVersionedConstraintDefinitions(
      previous.versioned_constraint_definitions ?? {},
      current.versioned_constraint_definitions ?? {}
    ),
    "versioned_constraint_definitions changed",
    state => {
      required_bump = state.required_bump;
      reasons.push(...state.reasons);
    },
    required_bump
  );

  return {
    required_bump,
    reasons
  };
}

function upgradeBumpIfNeeded(
  candidate: ConfigVersionBump,
  reason: string,
  apply: (state: { required_bump: ConfigVersionBump; reasons: string[] }) => void,
  current: ConfigVersionBump
): void {
  if (BUMP_RANK[candidate] > BUMP_RANK[current]) {
    apply({
      required_bump: candidate,
      reasons: [reason]
    });
    return;
  }

  if (candidate !== "none" && BUMP_RANK[candidate] === BUMP_RANK[current]) {
    apply({
      required_bump: current,
      reasons: [reason]
    });
  }
}

function compareGovernance(
  previous: EngineConfig["governance"],
  current: EngineConfig["governance"]
): ConfigVersionBump {
  const prevPriority = JSON.stringify(previous.version_selection_priority ?? []);
  const currPriority = JSON.stringify(current.version_selection_priority ?? []);

  if (prevPriority !== currPriority) {
    return "major";
  }

  if ((previous.override_mode ?? "allow") !== (current.override_mode ?? "allow")) {
    return "major";
  }

  return "none";
}

function comparePolicies(
  previous: PolicyConfig[],
  current: PolicyConfig[]
): ConfigVersionBump {
  const prevKeys = new Set(previous.map(p => `${p.policy_id}::${p.version}`));
  const currKeys = new Set(current.map(p => `${p.policy_id}::${p.version}`));

  if (setEquals(prevKeys, currKeys)) {
    return "none";
  }

  if (isStrictSuperset(currKeys, prevKeys)) {
    return "minor";
  }

  return "major";
}

function compareConstraints(
  previous: ConstraintConfig[],
  current: ConstraintConfig[]
): ConfigVersionBump {
  const prevKeys = new Set(
    previous.flatMap(c => c.versions.map(v => `${c.constraint_id}::${v.version}::${v.status}`))
  );
  const currKeys = new Set(
    current.flatMap(c => c.versions.map(v => `${c.constraint_id}::${v.version}::${v.status}`))
  );

  if (setEquals(prevKeys, currKeys)) {
    return "none";
  }

  if (isStrictSuperset(currKeys, prevKeys)) {
    return "minor";
  }

  return "major";
}

function compareConstraintDefinitions(
  previous: ConstraintDefinitionsConfig,
  current: ConstraintDefinitionsConfig
): ConfigVersionBump {
  const prevKeys = new Set(Object.keys(previous));
  const currKeys = new Set(Object.keys(current));

  if (!setEquals(prevKeys, currKeys)) {
    return isStrictSuperset(currKeys, prevKeys) ? "minor" : "major";
  }

  for (const key of Array.from(prevKeys).sort()) {
    const prevValue = JSON.stringify(previous[key]);
    const currValue = JSON.stringify(current[key]);

    if (prevValue !== currValue) {
      return "major";
    }
  }

  return "none";
}

function compareVersionedConstraintDefinitions(
  previous: VersionedConstraintDefinitionsConfig,
  current: VersionedConstraintDefinitionsConfig
): ConfigVersionBump {
  const prevKeys = new Set(Object.keys(previous));
  const currKeys = new Set(Object.keys(current));

  if (!setEquals(prevKeys, currKeys)) {
    return isStrictSuperset(currKeys, prevKeys) ? "minor" : "major";
  }

  for (const key of Array.from(prevKeys).sort()) {
    const prevEntries = previous[key] ?? [];
    const currEntries = current[key] ?? [];

    const prevSet = new Set(prevEntries.map(entry => JSON.stringify(entry)));
    const currSet = new Set(currEntries.map(entry => JSON.stringify(entry)));

    if (setEquals(prevSet, currSet)) {
      continue;
    }

    if (isStrictSuperset(currSet, prevSet)) {
      return "minor";
    }

    return "major";
  }

  return "none";
}

function setEquals(left: Set<string>, right: Set<string>): boolean {
  if (left.size !== right.size) {
    return false;
  }

  for (const value of left) {
    if (!right.has(value)) {
      return false;
    }
  }

  return true;
}

function isStrictSuperset(candidate: Set<string>, baseline: Set<string>): boolean {
  if (candidate.size <= baseline.size) {
    return false;
  }

  for (const value of baseline) {
    if (!candidate.has(value)) {
      return false;
    }
  }

  return true;
}
