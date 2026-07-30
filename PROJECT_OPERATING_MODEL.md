# PROJECT OPERATING MODEL

Development model for the Controlled Email Intake Engine.

---

# Phase Development

The system evolves through controlled architecture phases.

Each phase introduces one capability.

Example:

C1 — Core pipeline
C2 — Policy reference layer
C3 — Human decision layer
C4 — Explainability layer

---

# Phase Discipline

Rules:

• one architectural goal per phase
• minimal code changes
• regression validation required
• snapshot lock after completion

---

# Snapshot Discipline

Each phase must produce a snapshot document.

Snapshots record:

• architecture state
• locked behaviors
• future phase plan

Snapshots protect the project from regression.

---

# Governance Commitment

The project prioritizes:

deterministic behavior
audit transparency
human authority