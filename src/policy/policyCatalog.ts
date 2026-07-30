import type { PolicyRef } from "./policyTypes";

export const POLICY_VERSION: "v0.1" = "v0.1";

export const POLICY_CATALOG: Record<PolicyRef["id"], PolicyRef> = {
  "POLICY.SECURITY.CREDENTIALS": {
    id: "POLICY.SECURITY.CREDENTIALS",
    title: "Credential exposure handling",
    version: POLICY_VERSION,
    doc_path: "docs/policy/security_credentials.md",
  },
  "POLICY.LEGAL.THREATS": {
    id: "POLICY.LEGAL.THREATS",
    title: "Legal threat escalation",
    version: POLICY_VERSION,
    doc_path: "docs/policy/legal_threats.md",
  },
  "POLICY.QUALITY.INSUFFICIENT_CONTEXT": {
    id: "POLICY.QUALITY.INSUFFICIENT_CONTEXT",
    title: "Insufficient context manual review",
    version: POLICY_VERSION,
    doc_path: "docs/policy/insufficient_context.md",
  },
  "POLICY.SUPPORT.INVOICE_RESEND": {
    id: "POLICY.SUPPORT.INVOICE_RESEND",
    title: "Invoice resend support handling",
    version: POLICY_VERSION,
    doc_path: "docs/policy/invoice_resend.md",
  },
};