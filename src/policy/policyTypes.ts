export type PolicyId =
  | "POLICY.SECURITY.CREDENTIALS"
  | "POLICY.LEGAL.THREATS"
  | "POLICY.QUALITY.INSUFFICIENT_CONTEXT"
  | "POLICY.SUPPORT.INVOICE_RESEND";

export type PolicyRef = {
  id: PolicyId;
  title: string;
  version: "v0.1";
  // keep stable: relative path only (no URLs for now)
  doc_path: string; // e.g. "docs/policy/security_credentials.md"
};

export type RiskSignalCode =
  | "CRED_IN_TEXT"
  | "LEGAL_THREAT"
  | "UNKNOWN_CATEGORY"
  | "INTENT_JOB_ALERT";