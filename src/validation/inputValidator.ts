import type { InputV01 } from "../types/contracts.js";

export function assertValidInput(input: unknown): asserts input is InputV01 {
  if (typeof input !== "object" || input === null) throw new Error("Invalid input: not an object");
  const any = input as any;
  if (any.input_version !== "v0.1") throw new Error("Invalid input_version");
  if (any.mode !== "DEMO" && any.mode !== "LOCAL") throw new Error("Invalid mode");
  if (!any.email || typeof any.email !== "object") throw new Error("Invalid email");
  if (typeof any.email.subject !== "string" || any.email.subject.length === 0) throw new Error("Invalid email.subject");
  if (typeof any.email.body !== "string" || any.email.body.length === 0) throw new Error("Invalid email.body");
}