import { ImapFlow } from "imapflow";
import { simpleParser, type AddressObject } from "mailparser";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import { runPipelineWithMockExtraction } from "../index.js";
import { stabilizeIncomingEmail } from "../ingestion/ingestionStabilizer.js";
import {
  buildMessageLedgerEntry,
  computeContentFingerprint,
  computeMessageKey,
  computeSubjectFingerprint,
  loadMessageLedger,
  lookupCrossRunReplay,
  persistMessageLedger,
  upsertMessageLedgerEntry
} from "../ingestion/state/messageLedger.js";
import type { InputV01, OutputV05 } from "../types/contracts.js";
import { assertValidInput } from "../validation/inputValidator.js";
import { assertValidOutput } from "../validation/outputValidator.js";

type RequiredEnv = {
  IMAP_HOST: string;
  IMAP_PORT: number;
  IMAP_SECURE: boolean;
  IMAP_USER: string;
  IMAP_PASS: string;
  IMAP_MAILBOX: string;
  IMAP_MAX_MESSAGES: number;
};

const BATCH_HARD_LIMIT = 10;
const SENDER_BURST_LIMIT = 3;

function requireEnv(name: string): string {
  const value = process.env[name];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Missing env: ${name}`);
  }

  return value.trim();
}

function parsePositiveInt(name: string, rawValue: string): number {
  const value = Number(rawValue);

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Invalid positive integer for ${name}: ${rawValue}`);
  }

  return value;
}

function parseBoolean(name: string, rawValue: string): boolean {
  if (rawValue === "true") return true;
  if (rawValue === "false") return false;

  throw new Error(`Invalid boolean for ${name}: ${rawValue}. Expected "true" or "false".`);
}

function readEnv(): RequiredEnv {
  const imapHost = requireEnv("IMAP_HOST");
  const imapPort = parsePositiveInt("IMAP_PORT", requireEnv("IMAP_PORT"));
  const imapSecure = parseBoolean("IMAP_SECURE", requireEnv("IMAP_SECURE"));
  const imapUser = requireEnv("IMAP_USER");
  const imapPass = requireEnv("IMAP_PASS");
  const imapMailbox = (process.env.IMAP_MAILBOX ?? "INBOX").trim() || "INBOX";
  const imapMaxMessages = parsePositiveInt(
    "IMAP_MAX_MESSAGES",
    (process.env.IMAP_MAX_MESSAGES ?? "5").trim()
  );

  return {
    IMAP_HOST: imapHost,
    IMAP_PORT: imapPort,
    IMAP_SECURE: imapSecure,
    IMAP_USER: imapUser,
    IMAP_PASS: imapPass,
    IMAP_MAILBOX: imapMailbox,
    IMAP_MAX_MESSAGES: imapMaxMessages
  };
}

function normalizeText(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function addressToText(value: AddressObject | AddressObject[] | undefined): string {
  if (!value) return "";

  if (Array.isArray(value)) {
    return value
      .map((entry) => normalizeText(entry.text))
      .filter(Boolean)
      .join(", ");
  }

  return normalizeText(value.text);
}

function normalizeSenderKey(from: string): string {
  return from.trim().toLowerCase();
}

function buildInput(email: {
  subject: string;
  body: string;
  from: string;
  to: string;
  date: string;
}): InputV01 {
  return {
    input_version: "v0.1",
    mode: "LOCAL",
    email,
    context: {
      language_hint: "auto",
      user_intent_hint: "real_inbox_email"
    }
  };
}

function truncateSubject(subject: string, maxLength = 40): string {
  if (subject.length <= maxLength) return subject;
  return `${subject.slice(0, maxLength - 3)}...`;
}

function summarizeSignals(out: OutputV05): string {
  const signalCodes = out.ai_assessment.risk.signals.map((signal) => signal.code);
  return signalCodes.length > 0 ? signalCodes.join(",") : "none";
}

function summarizeTrace(out: OutputV05): string {
  const basis = out.ai_assessment.decision_trace.recommendation_basis;
  return basis.length > 0 ? basis[0] : "none";
}

function summaryLine(uid: number, subject: string, out: OutputV05): string {
  const risk = out.ai_assessment.risk.overall_severity.toUpperCase();
  const action = out.ai_assessment.recommendation.recommended_action;
  const routing = out.ai_assessment.recommendation.routing;
  const blocked = out.ai_assessment.risk.blocked ? "blocked" : "clear";
  const signals = summarizeSignals(out);
  const trace = summarizeTrace(out);

  return [
    `UID ${uid}`,
    truncateSubject(subject),
    risk,
    action,
    routing,
    blocked,
    `signals=${signals}`,
    `trace=${trace}`
  ].join(" | ");
}

function ingestionSkipLine(
  uid: number,
  subject: string,
  decision: "drop" | "quarantine" | "defer",
  technicalSignals: string[],
  reasons: string[]
): string {
  const signalText = technicalSignals.length > 0 ? technicalSignals.join(",") : "none";
  const reasonText = reasons.length > 0 ? reasons.join(" ; ") : "no_reason";

  return [
    `UID ${uid}`,
    truncateSubject(subject),
    `ingestion_${decision}`,
    `signals=${signalText}`,
    `reason=${reasonText}`
  ].join(" | ");
}

function crossRunReplayLine(
  uid: number,
  subject: string,
  previousStatus: string,
  previousReason: string
): string {
  return [
    `UID ${uid}`,
    truncateSubject(subject),
    "cross_run_replay",
    "signals=CROSS_RUN_REPLAY",
    `previous_status=${previousStatus}`,
    `previous_reason=${previousReason}`
  ].join(" | ");
}

function saveResult(uid: number, date: string, payload: unknown): string {
  const dir = "runtime/inbox-output";
  mkdirSync(dir, { recursive: true });

  const safeDate = date.includes("T") ? date.split("T")[0] : "1970-01-01";
  const filePath = join(dir, `${safeDate}_uid-${uid}.json`);

  writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");

  return filePath;
}

async function main(): Promise<void> {
  const env = readEnv();
  const runId = new Date().toISOString().replace(/[:.]/g, "-");

  let processedCount = 0;
  let savedCount = 0;
  let failedCount = 0;
  let droppedCount = 0;
  let quarantinedCount = 0;
  let deferredCount = 0;
  let replaySkippedCount = 0;

  let ledgerLoadDegraded = false;
  let ledgerWriteDegraded = false;

  const processedUIDs = new Set<number>();
  const senderCounts = new Map<string, number>();

  let ledgerMap = new Map();

  try {
    const loadedLedger = await loadMessageLedger();
    ledgerMap = loadedLedger.map;
  } catch (error) {
    ledgerLoadDegraded = true;
    console.warn(
      "[C6-E1] message ledger unavailable on read; continuing in degraded mode.",
      error
    );
  }

  const client = new ImapFlow({
    host: env.IMAP_HOST,
    port: env.IMAP_PORT,
    secure: env.IMAP_SECURE,
    auth: {
      user: env.IMAP_USER,
      pass: env.IMAP_PASS
    },
    logger: false
  });

  await client.connect();

  try {
    const lock = await client.getMailboxLock(env.IMAP_MAILBOX);

    try {
      const searchResult = await client.search({ seen: false });
      const unseenIds = Array.isArray(searchResult) ? [...searchResult].sort((a, b) => a - b) : [];
      const selectedIds = unseenIds.slice(-env.IMAP_MAX_MESSAGES);

      if (selectedIds.length === 0) {
        console.log(`No unseen emails in mailbox "${env.IMAP_MAILBOX}".`);
        return;
      }

      console.log(
        `Processing ${selectedIds.length} unseen email(s) from mailbox "${env.IMAP_MAILBOX}"...\n`
      );

      const batchAllowsFullProcessing = selectedIds.length <= BATCH_HARD_LIMIT;

      for await (const msg of client.fetch(selectedIds, { uid: true, source: true })) {
        let currentSubject = "(no subject)";
        let currentBody = "(empty)";
        let currentFrom = "";
        let currentTo = "";
        let currentDate = "1970-01-01T00:00:00.000Z";
        let currentMessageIdHeader: string | undefined;
        let currentTextBody = "";
        let currentHtmlBody = "";
        let currentMessageKey: string | undefined;

        try {
          if (processedUIDs.has(msg.uid)) {
            console.log(
              ingestionSkipLine(
                msg.uid,
                "(duplicate in run)",
                "defer",
                ["DUPLICATE_IN_RUN"],
                ["Email UID already processed in the current inbox run."]
              )
            );
            console.log("");

            deferredCount += 1;
            continue;
          }

          if (!msg.source) {
            console.log(`UID ${msg.uid} | skipped | empty_source`);
            failedCount += 1;
            continue;
          }

          const parsed = await simpleParser(msg.source);

          currentSubject = normalizeText(parsed.subject) || "(no subject)";
          currentTextBody = normalizeText(parsed.text);
          currentHtmlBody = parsed.html ? String(parsed.html) : "";
          currentBody = currentTextBody || normalizeText(currentHtmlBody) || "(empty)";
          currentFrom = addressToText(parsed.from);
          currentTo = addressToText(parsed.to);
          currentDate = parsed.date?.toISOString() || "1970-01-01T00:00:00.000Z";
          currentMessageIdHeader = normalizeText(parsed.messageId) || undefined;

          currentMessageKey = computeMessageKey({
            imapUid: msg.uid,
            messageIdHeader: currentMessageIdHeader,
            sender: currentFrom,
            subject: currentSubject,
            receivedAt: currentDate,
            textBody: currentTextBody,
            htmlBody: currentHtmlBody
          });

          const replayLookup = ledgerLoadDegraded
            ? {
                exists: false,
                entry: undefined,
                shouldEmitCrossRunReplay: false
              }
            : lookupCrossRunReplay(currentMessageKey, ledgerMap);

          if (replayLookup.shouldEmitCrossRunReplay) {
            console.log(
              crossRunReplayLine(
                msg.uid,
                currentSubject,
                replayLookup.entry?.status ?? "unknown",
                replayLookup.entry?.statusReason ?? "unknown"
              )
            );
            console.log("");

            const replayEntry = buildMessageLedgerEntry({
              runId,
              messageKey: currentMessageKey,
              sender: currentFrom || "unknown@unknown",
              receivedAt: currentDate,
              status: "skipped_cross_run_replay",
              statusReason: "existing_message_key_in_persistent_ledger",
              existingEntry: replayLookup.entry,
              imapUid: msg.uid,
              messageIdHeader: currentMessageIdHeader,
              contentFingerprint: computeContentFingerprint({
                imapUid: msg.uid,
                messageIdHeader: currentMessageIdHeader,
                sender: currentFrom,
                subject: currentSubject,
                receivedAt: currentDate,
                textBody: currentTextBody,
                htmlBody: currentHtmlBody
              }),
              subjectFingerprint: computeSubjectFingerprint(currentSubject)
            });

            if (!ledgerLoadDegraded) {
              ledgerMap = upsertMessageLedgerEntry(ledgerMap, replayEntry);
            }

            replaySkippedCount += 1;
            continue;
          }

          if (!batchAllowsFullProcessing && processedCount >= BATCH_HARD_LIMIT) {
            console.log(
              ingestionSkipLine(
                msg.uid,
                "(batch rate limited)",
                "defer",
                ["RATE_LIMIT_BATCH"],
                [
                  `Batch contains more than ${BATCH_HARD_LIMIT} selected emails; remaining emails are deferred for this run.`
                ]
              )
            );
            console.log("");

            deferredCount += 1;
            continue;
          }

          const senderKey = normalizeSenderKey(currentFrom);
          const currentSenderCount = senderCounts.get(senderKey) ?? 0;

          if (senderKey !== "" && currentSenderCount >= SENDER_BURST_LIMIT) {
            console.log(
              ingestionSkipLine(
                msg.uid,
                currentSubject,
                "defer",
                ["SENDER_BURST"],
                [`Sender exceeded per-run burst limit of ${SENDER_BURST_LIMIT} accepted emails.`]
              )
            );
            console.log("");

            deferredCount += 1;
            continue;
          }

          const stabilization = stabilizeIncomingEmail({
            subject: currentSubject,
            body: currentBody,
            from: currentFrom,
            to: currentTo,
            date: currentDate
          });

          if (stabilization.gate_decision !== "accept") {
            console.log(
              ingestionSkipLine(
                msg.uid,
                stabilization.normalized_email.subject || currentSubject,
                stabilization.gate_decision,
                stabilization.technical_signals,
                stabilization.reasons
              )
            );
            console.log("");

            if (stabilization.gate_decision === "drop") droppedCount += 1;
            if (stabilization.gate_decision === "quarantine") quarantinedCount += 1;
            if (stabilization.gate_decision === "defer") deferredCount += 1;

            if (
              !ledgerLoadDegraded &&
              currentMessageKey &&
              stabilization.gate_decision !== "defer"
            ) {
              const terminalGateEntry = buildMessageLedgerEntry({
                runId,
                messageKey: currentMessageKey,
                sender: stabilization.normalized_email.from || currentFrom || "unknown@unknown",
                receivedAt: stabilization.normalized_email.date || currentDate,
                status: "processed",
                statusReason:
                  stabilization.gate_decision === "drop"
                    ? "ingestion_drop_terminal"
                    : "ingestion_quarantine_terminal",
                imapUid: msg.uid,
                messageIdHeader: currentMessageIdHeader,
                contentFingerprint: computeContentFingerprint({
                  imapUid: msg.uid,
                  messageIdHeader: currentMessageIdHeader,
                  sender: currentFrom,
                  subject: currentSubject,
                  receivedAt: currentDate,
                  textBody: currentTextBody,
                  htmlBody: currentHtmlBody
                }),
                subjectFingerprint: computeSubjectFingerprint(currentSubject)
              });

              ledgerMap = upsertMessageLedgerEntry(ledgerMap, terminalGateEntry);
            }

            continue;
          }

          const input = buildInput(stabilization.normalized_email);

          assertValidInput(input);

          const result = runPipelineWithMockExtraction(input);

          assertValidOutput(result);

          const payload = {
            email_meta: {
              uid: msg.uid,
              subject: stabilization.normalized_email.subject,
              from: stabilization.normalized_email.from,
              to: stabilization.normalized_email.to,
              date: stabilization.normalized_email.date,
              message_key: currentMessageKey
            },
            ingestion: {
              gate_decision: stabilization.gate_decision,
              technical_signals: stabilization.technical_signals,
              reasons: stabilization.reasons
            },
            result
          };

          const savedPath = saveResult(msg.uid, stabilization.normalized_email.date, payload);

          console.log(summaryLine(msg.uid, stabilization.normalized_email.subject, result));
          console.log(`saved=${savedPath}\n`);

          processedUIDs.add(msg.uid);

          if (senderKey !== "") {
            senderCounts.set(senderKey, currentSenderCount + 1);
          }

          if (!ledgerLoadDegraded && currentMessageKey) {
            const finalLedgerStatus =
              result.ai_assessment.recommendation.recommended_action === "manual_review"
                ? "manual_review_emitted"
                : "processed";

            const finalLedgerReason =
              result.ai_assessment.recommendation.recommended_action === "manual_review"
                ? "manual_review_output_emitted"
                : "initial_processing_complete";

            const successEntry = buildMessageLedgerEntry({
              runId,
              messageKey: currentMessageKey,
              sender: stabilization.normalized_email.from || currentFrom || "unknown@unknown",
              receivedAt: stabilization.normalized_email.date || currentDate,
              status: finalLedgerStatus,
              statusReason: finalLedgerReason,
              imapUid: msg.uid,
              messageIdHeader: currentMessageIdHeader,
              contentFingerprint: computeContentFingerprint({
                imapUid: msg.uid,
                messageIdHeader: currentMessageIdHeader,
                sender: currentFrom,
                subject: currentSubject,
                receivedAt: currentDate,
                textBody: currentTextBody,
                htmlBody: currentHtmlBody
              }),
              subjectFingerprint: computeSubjectFingerprint(currentSubject),
              auditRef: savedPath
            });

            ledgerMap = upsertMessageLedgerEntry(ledgerMap, successEntry);
          }

          processedCount += 1;
          savedCount += 1;
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.log(`UID ${msg.uid} | failed | ${message}\n`);
          failedCount += 1;

          if (!ledgerLoadDegraded && currentMessageKey) {
            try {
              const errorEntry = buildMessageLedgerEntry({
                runId,
                messageKey: currentMessageKey,
                sender: currentFrom || "unknown@unknown",
                receivedAt: currentDate,
                status: "error",
                statusReason: "ingestion_pipeline_exception",
                imapUid: msg.uid,
                messageIdHeader: currentMessageIdHeader,
                contentFingerprint: computeContentFingerprint({
                  imapUid: msg.uid,
                  messageIdHeader: currentMessageIdHeader,
                  sender: currentFrom,
                  subject: currentSubject,
                  receivedAt: currentDate,
                  textBody: currentTextBody,
                  htmlBody: currentHtmlBody
                }),
                subjectFingerprint: computeSubjectFingerprint(currentSubject)
              });

              ledgerMap = upsertMessageLedgerEntry(ledgerMap, errorEntry);
            } catch (ledgerError) {
              console.warn(
                `[C6-E1] failed to record error ledger entry for UID ${msg.uid}:`,
                ledgerError
              );
            }
          }
        }
      }

      if (!ledgerLoadDegraded) {
        try {
          await persistMessageLedger(ledgerMap.values());
        } catch (error) {
          ledgerWriteDegraded = true;
          console.warn(
            "[C6-E1] message ledger unavailable on write; run completed in degraded mode.",
            error
          );
        }
      }

      console.log("Done.");
      console.log(
        [
          `processed=${processedCount}`,
          `saved=${savedCount}`,
          `failed=${failedCount}`,
          `dropped=${droppedCount}`,
          `quarantined=${quarantinedCount}`,
          `deferred=${deferredCount}`,
          `replay_skipped=${replaySkippedCount}`,
          `ledger_load_degraded=${ledgerLoadDegraded}`,
          `ledger_write_degraded=${ledgerWriteDegraded}`
        ].join(" ")
      );
      console.log("Results saved in runtime/inbox-output/");
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }
}

main().catch((error: unknown) => {
  console.error("Inbox failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
