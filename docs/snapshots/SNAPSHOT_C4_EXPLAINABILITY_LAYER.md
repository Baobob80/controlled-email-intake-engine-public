# SNAPSHOT — C4 Explainability Layer

Date: 2026

Engine version: OutputV04

## Architecture

C1 — Core Risk Engine  
C2 — Policy Reference Layer  
C3 — Human Decision Layer  
C4 — Explainability Layer

## Explainability

decision_trace provides deterministic explanation:

- signals_detected
- rules_triggered
- policies_referenced
- recommendation_basis

Explainability is post-decision and does not modify risk logic.

## Contract

OutputV04 is the current canonical output.

Backward compatibility:
- OutputV01 locked
- OutputV02 additive
- OutputV03 additive
- OutputV04 additive
