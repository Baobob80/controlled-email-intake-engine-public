# SNAPSHOT — C6-E1 MESSAGE PERSISTENCE DISCIPLINE (VERIFIED)

## Status
C6-E1 — VERIFIED

## Date
2026-04-03

---

# 1. Phase Overview

C6-E1 introduces **cross-run message persistence discipline** into the Controlled Email Intake Engine.

This phase establishes a minimal, deterministic state layer that enables the system to:

- recognize previously processed messages across runs
- prevent unintended re-processing
- maintain audit-consistent identity over time

This is the first phase where **time enters the system as a controlled dimension**.

---

# 2. Core Principle Reinforcement

The phase fully respects and preserves the system's core principle:

> LLM extracts → System decides → Human retains authority

C6-E1 does not introduce:
- autonomous decisions
- probabilistic memory
- hidden heuristics

All persistence is:
- explicit
- deterministic
- audit-visible

---

# 3. Scope of Implementation

## 3.1 New Module

Introduced:

src/ingestion/state/messageLedger.ts

Responsibilities:
- loadMessageLedger
- persistMessageLedger
- computeMessageKey
- lookupCrossRunReplay
- buildMessageLedgerEntry
- upsertMessageLedgerEntry

---

## 3.2 Runtime State Layer

Introduced:

runtime/state/
  ├── _meta.json
  └── message-ledger.jsonl

### Properties:

- JSONL-based latest-state ledger
- deterministic overwrite (not append-only log)
- no hidden state
- no background processing

---

## 3.3 runInbox Integration

runInbox.ts extended with:

- ledger load at run start
- messageKey computation per email
- replay detection before pipeline execution
- replay skip logic (CROSS_RUN_REPLAY)
- ledger update after processing
- safe persist at run end
- degraded read/write flags

---

## 3.4 ingestionStabilizer.ts

NO CHANGES

Rationale:
- remains pure D1 gate discipline
- remains stateless
- no cross-run awareness introduced

---

# 4. Message Identity Model

Message identity is derived using:

1. Message-ID header (primary)
2. fallback:
   - sender
   - subject
   - receivedAt
   - content fingerprint

Result:
- stable, replay-safe messageKey
- no reliance on IMAP UID as primary identity

---

# 5. Replay Discipline

## Introduced Signal

CROSS_RUN_REPLAY

## Behavior

If messageKey exists in ledger with terminal status:

- message is NOT reprocessed
- pipeline execution is skipped
- summary output includes replay information
- ledger is updated with replay state

---

# 6. Status Model

Introduced statuses:

- processed
- manual_review_emitted
- skipped_cross_run_replay
- error

## Terminal statuses (block replay)

- processed
- manual_review_emitted
- skipped_cross_run_replay

---

# 7. Verification Evidence

## 7.1 First Run

- unseen emails processed
- outputs saved
- ledger created
- ledger populated
- replay_skipped = 0

## 7.2 Second Run

- same messages detected
- CROSS_RUN_REPLAY triggered
- messages skipped
- replay_skipped > 0

Example:

UID XXXX | ... | cross_run_replay | signals=CROSS_RUN_REPLAY

---

## 7.3 Degradation Flags

Observed:

ledger_load_degraded=false  
ledger_write_degraded=false  

---

# 8. Non-Goals (Explicitly Excluded)

C6-E1 intentionally does NOT include:

- sender-level memory
- reputation systems
- scoring models
- SQLite / database layer
- event sourcing
- replay recovery workflows
- policy layer changes
- ingestionStabilizer changes

---

# 9. Architectural Impact

## Before C6-E1

System scope:
- deterministic within single run

## After C6-E1

System scope:
- deterministic across runs

This enables:
- stable audit continuity
- prevention of duplicate processing
- foundation for admissibility boundaries (future C7)

---

# 10. Known Limitations

- sender stored as full display string (not normalized email only)
- replay depends on IMAP availability of messages
- no historical event log (latest-state only)

These are acceptable for current phase.

---

# 11. Risk Assessment

## Risks mitigated

- duplicate processing across runs
- inconsistent audit state
- re-triggered manual reviews

## Risks introduced

- minimal (file-based persistence)
- controlled via degraded mode fallback

---

# 12. Compliance with Project Rules

C6-E1 fully complies with:

- additive architecture canon
- minimal patch rule
- no hidden state rule
- explainability doctrine
- human authority preservation

---

# 13. Final Assessment

C6-E1 is:

- technically stable
- architecturally clean
- scope-disciplined
- production-aligned (within current phase boundaries)

---

# 14. Next Phase Options

Potential next steps:

## Option A — C6-E2
Sender-level cross-run discipline (strictly controlled)

## Option B — Hardening pass
- sender normalization
- minor structural tightening
- test coverage expansion

## Option C — Preparation for C7
Execution boundary design (no implementation yet)

---

# FINAL VERDICT

C6-E1 — MESSAGE PERSISTENCE DISCIPLINE

STATUS: VERIFIED

System now supports:

→ deterministic processing  
→ cross-run identity  
→ replay prevention  
→ audit continuity  

without violating core governance principles.

