# SNAPSHOT C-1 — Engine v0.1 LOCKED

Date: 2026-03-04
Project: Controlled Email Intake Engine
Mode: DEMO + LOCAL (manual paste)
Principle: LLM extracts → Rules decide → Human retains authority

## What is LOCKED
- Fixture regression harness: PASS (all fixtures matched)
- Output schema version: v0.1
- Deterministic rule layer is mandatory
- No integrations: no Gmail, no auto-send, no DB, no auth
- Human approval required in all outputs
- Routing outcomes: support / security / legal / owner
- Draft reply is deterministic and policy-safe (never includes sensitive content)

## Verification
Commands:
- npm run build
- npm run demo

Expected result:
- PASS: all fixtures matched.

## Artifacts
- fixtures/demo/* (inputs)
- fixtures/expected/* (golden outputs)
- docs/schemas/* (input/extraction/output)
- docs/risk/RISK_MATRIX.md
- docs/rules/RULE_PRECEDENCE.md

## Next planned step (not started)
C-2: Add Policy References (policy_id / policy_ref per signal) WITHOUT changing existing outputs unless version-bumped.
