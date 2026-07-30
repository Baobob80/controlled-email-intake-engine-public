import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCanonicalSender } from "./messageLedger.identityPatch.js";

export const MESSAGE_LEDGER_SCHEMA_VERSION = "1";
export const MESSAGE_LEDGER_ENGINE_PHASE = "C6-E1";

export const MESSAGE_LEDGER_STATUSES = [
  "seen",
  "processed",
  "skipped_cross_run_replay",
  "manual_review_emitted",
  "error"
] as const;

export type MessageLedgerStatus = (typeof MESSAGE_LEDGER_STATUSES)[number];

export interface MessageLedgerEntry {
  stateSchemaVersion: string;
  enginePhase: string;
  messageKey: string;
  imapUid?: number;
  messageIdHeader?: string;
  sender: string;
  receivedAt: string;
  firstSeenRunId: string;
  lastSeenRunId: string;
  status: MessageLedgerStatus;
  statusReason: string;
  contentFingerprint?: string;
  subjectFingerprint?: string;
  auditRef?: string;
  updatedAt: string;
}

export interface MessageLedgerMeta {
  stateSchemaVersion: string;
  enginePhase: string;
  ledgerType: "message-latest-state-jsonl";
  createdAt: string;
  updatedAt: string;
}

export interface MessageIdentityInput {
  imapUid?: number;
  messageIdHeader?: string | null;
  sender?: string | null;
  subject?: string | null;
  receivedAt?: string | null;
  textBody?: string | null;
  htmlBody?: string | null;
}

export interface MessageLedgerPaths {
  stateDir: string;
  ledgerFilePath: string;
  metaFilePath: string;
}

export interface LoadedMessageLedger {
  meta: MessageLedgerMeta;
  entries: MessageLedgerEntry[];
  map: Map<string, MessageLedgerEntry>;
}

export interface ReplayLookupResult {
  exists: boolean;
  entry?: MessageLedgerEntry;
  shouldEmitCrossRunReplay: boolean;
}

const DEFAULT_RUNTIME_STATE_DIR = path.resolve(process.cwd(), "runtime", "state");
const DEFAULT_LEDGER_FILE_NAME = "message-ledger.jsonl";
const DEFAULT_META_FILE_NAME = "_meta.json";

const REPLAY_BLOCKING_STATUSES = new Set<MessageLedgerStatus>([
  "processed",
  "manual_review_emitted",
  "skipped_cross_run_replay"
]);

export function getDefaultMessageLedgerPaths(): MessageLedgerPaths {
  const stateDir = DEFAULT_RUNTIME_STATE_DIR;

  return {
    stateDir,
    ledgerFilePath: path.join(stateDir, DEFAULT_LEDGER_FILE_NAME),
    metaFilePath: path.join(stateDir, DEFAULT_META_FILE_NAME)
  };
}

export async function ensureMessageLedgerStorage(
  paths: MessageLedgerPaths = getDefaultMessageLedgerPaths(),
  nowIso: string = new Date().toISOString()
): Promise<void> {
  await mkdir(paths.stateDir, { recursive: true });

  const meta = await readMetaIfExists(paths.metaFilePath);
  if (!meta) {
    const initialMeta: MessageLedgerMeta = {
      stateSchemaVersion: MESSAGE_LEDGER_SCHEMA_VERSION,
      enginePhase: MESSAGE_LEDGER_ENGINE_PHASE,
      ledgerType: "message-latest-state-jsonl",
      createdAt: nowIso,
      updatedAt: nowIso
    };

    await writeFile(paths.metaFilePath, `${JSON.stringify(initialMeta, null, 2)}\n`, "utf8");
  }

  try {
    await readFile(paths.ledgerFilePath, "utf8");
  } catch {
    await writeFile(paths.ledgerFilePath, "", "utf8");
  }
}

export async function loadMessageLedger(
  paths: MessageLedgerPaths = getDefaultMessageLedgerPaths()
): Promise<LoadedMessageLedger> {
  await ensureMessageLedgerStorage(paths);

  const [meta, ledgerRaw] = await Promise.all([
    readMeta(paths.metaFilePath),
    readFile(paths.ledgerFilePath, "utf8")
  ]);

  const entries = parseJsonlLedger(ledgerRaw);
  const map = new Map<string, MessageLedgerEntry>();

  for (const entry of entries) {
    map.set(entry.messageKey, entry);
  }

  return {
    meta,
    entries: Array.from(map.values()),
    map
  };
}

export async function persistMessageLedger(
  entries: Iterable<MessageLedgerEntry>,
  paths: MessageLedgerPaths = getDefaultMessageLedgerPaths(),
  nowIso: string = new Date().toISOString()
): Promise<void> {
  await ensureMessageLedgerStorage(paths, nowIso);

  const normalizedEntries = Array.from(entries)
    .sort((a, b) => a.messageKey.localeCompare(b.messageKey))
    .map(validateLedgerEntry);

  const jsonl = normalizedEntries.map((entry) => JSON.stringify(entry)).join("\n");
  await writeFile(paths.ledgerFilePath, jsonl ? `${jsonl}\n` : "", "utf8");

  const previousMeta = await readMeta(paths.metaFilePath);
  const nextMeta: MessageLedgerMeta = {
    ...previousMeta,
    updatedAt: nowIso
  };

  await writeFile(paths.metaFilePath, `${JSON.stringify(nextMeta, null, 2)}\n`, "utf8");
}

export function lookupCrossRunReplay(
  messageKey: string,
  ledgerMap: Map<string, MessageLedgerEntry>
): ReplayLookupResult {
  const entry = ledgerMap.get(messageKey);

  if (!entry) {
    return {
      exists: false,
      shouldEmitCrossRunReplay: false
    };
  }

  return {
    exists: true,
    entry,
    shouldEmitCrossRunReplay: REPLAY_BLOCKING_STATUSES.has(entry.status)
  };
}

export function upsertMessageLedgerEntry(
  ledgerMap: Map<string, MessageLedgerEntry>,
  entry: MessageLedgerEntry
): Map<string, MessageLedgerEntry> {
  const next = new Map(ledgerMap);
  next.set(entry.messageKey, validateLedgerEntry(entry));
  return next;
}

export function buildMessageLedgerEntry(params: {
  runId: string;
  messageKey: string;
  sender: string;
  receivedAt: string;
  status: MessageLedgerStatus;
  statusReason: string;
  existingEntry?: MessageLedgerEntry;
  imapUid?: number;
  messageIdHeader?: string;
  contentFingerprint?: string;
  subjectFingerprint?: string;
  auditRef?: string;
  updatedAt?: string;
}): MessageLedgerEntry {
  const updatedAt = params.updatedAt ?? new Date().toISOString();

  return validateLedgerEntry({
    stateSchemaVersion: MESSAGE_LEDGER_SCHEMA_VERSION,
    enginePhase: MESSAGE_LEDGER_ENGINE_PHASE,
    messageKey: params.messageKey,
    imapUid: params.imapUid,
    messageIdHeader: params.messageIdHeader,
    sender: getCanonicalSender(params.sender),
    receivedAt: normalizeIso(params.receivedAt),
    firstSeenRunId: params.existingEntry?.firstSeenRunId ?? params.runId,
    lastSeenRunId: params.runId,
    status: params.status,
    statusReason: params.statusReason,
    contentFingerprint: params.contentFingerprint,
    subjectFingerprint: params.subjectFingerprint,
    auditRef: params.auditRef,
    updatedAt
  });
}

export function computeMessageKey(input: MessageIdentityInput): string {
  const normalizedMessageId = normalizeMessageId(input.messageIdHeader);
  if (normalizedMessageId) {
    return normalizedMessageId;
  }

  const sender = getCanonicalSender(input.sender);
  const subject = normalizeFreeText(input.subject);
  const receivedAt = normalizeIsoOrEmpty(input.receivedAt);
  const contentFingerprint = computeContentFingerprint(input);

  if (contentFingerprint) {
    return sha256(`${sender}|${subject}|${receivedAt}|${contentFingerprint}`);
  }

  return sha256(`${sender}|${subject}|${receivedAt}|${String(input.imapUid ?? "")}`);
}

export function computeContentFingerprint(input: MessageIdentityInput): string | undefined {
  const candidate =
    normalizeFreeText(input.textBody) || normalizeFreeText(stripHtml(input.htmlBody));

  if (!candidate) {
    return undefined;
  }

  return `sha256:${sha256(candidate)}`;
}

export function computeSubjectFingerprint(subject?: string | null): string | undefined {
  const normalized = normalizeFreeText(subject);
  if (!normalized) {
    return undefined;
  }

  return `sha256:${sha256(normalized)}`;
}

function parseJsonlLedger(raw: string): MessageLedgerEntry[] {
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const entries: MessageLedgerEntry[] = [];

  for (const line of lines) {
    const parsed = JSON.parse(line) as MessageLedgerEntry;
    entries.push(validateLedgerEntry(parsed));
  }

  return entries;
}

function validateLedgerEntry(entry: MessageLedgerEntry): MessageLedgerEntry {
  if (!entry.messageKey) {
    throw new Error("Message ledger entry is missing messageKey.");
  }

  if (!entry.sender) {
    throw new Error(`Message ledger entry ${entry.messageKey} is missing sender.`);
  }

  if (!MESSAGE_LEDGER_STATUSES.includes(entry.status)) {
    throw new Error(`Message ledger entry ${entry.messageKey} has invalid status: ${entry.status}`);
  }

  return {
    ...entry,
    stateSchemaVersion: entry.stateSchemaVersion || MESSAGE_LEDGER_SCHEMA_VERSION,
    enginePhase: entry.enginePhase || MESSAGE_LEDGER_ENGINE_PHASE,
    sender: normalizeEmailLikeValue(entry.sender),
    receivedAt: normalizeIso(entry.receivedAt),
    updatedAt: normalizeIso(entry.updatedAt),
    firstSeenRunId: entry.firstSeenRunId,
    lastSeenRunId: entry.lastSeenRunId,
    statusReason: entry.statusReason || "unspecified"
  };
}

async function readMeta(metaPath: string): Promise<MessageLedgerMeta> {
  const raw = await readFile(metaPath, "utf8");
  const parsed = JSON.parse(raw) as MessageLedgerMeta;

  return {
    stateSchemaVersion: parsed.stateSchemaVersion || MESSAGE_LEDGER_SCHEMA_VERSION,
    enginePhase: parsed.enginePhase || MESSAGE_LEDGER_ENGINE_PHASE,
    ledgerType: "message-latest-state-jsonl",
    createdAt: normalizeIso(parsed.createdAt),
    updatedAt: normalizeIso(parsed.updatedAt)
  };
}

async function readMetaIfExists(metaPath: string): Promise<MessageLedgerMeta | null> {
  try {
    return await readMeta(metaPath);
  } catch {
    return null;
  }
}

function normalizeMessageId(value?: string | null): string {
  const normalized = normalizeFreeText(value);
  return normalized ? normalized : "";
}

function normalizeEmailLikeValue(value?: string | null): string {
  return normalizeFreeText(value);
}

function normalizeFreeText(value?: string | null): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeIso(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO date value: ${value}`);
  }

  return date.toISOString();
}

function normalizeIsoOrEmpty(value?: string | null): string {
  if (!value) {
    return "";
  }

  return normalizeIso(value);
}

function stripHtml(value?: string | null): string {
  return (value ?? "").replace(/<[^>]+>/g, " ");
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
