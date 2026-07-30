# Phase 0 — Architecture Definition (LOCK target: v0.1)

## Deterministic pipeline
1) Normalize input (subject/body + optional headers)
2) Extract (pluggable extractor; LLM optional but not authoritative)
3) Validate extraction (JSON schema + required fields)
4) Rule engine decides (deterministic risk + action mapping)
5) Draft reply (optional, policy-gated, never sent)

## Modes
- DEMO: fixture input -> expected output comparison
- LOCAL: manual paste -> output (no persistence)

## Invariants
- requires_human_approval = true ALWAYS
- no autonomous actions
- rule engine is decision authority
- extractor cannot decide recommendation/risk

## Deterministic outputs
- stable JSON contracts
- stable risk codes
- stable recommendation vocabulary

## Failure states
- schema invalid -> fail envelope (no decision)
- required fields missing -> fail envelope
- low confidence -> manual review / block draft
