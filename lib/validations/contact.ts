import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (at least 2 characters)."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().default("Phone Repair Quote / Inquiry"),
  area: z.string().trim().optional(),
  message: z.string().trim().min(5, "Please enter a message (at least 5 characters)."),
});

export const quickContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number."),
  area: z.string().trim().optional(),
  message: z.string().trim().optional(),
});

export function extractZodFieldErrors(issues: z.ZodIssue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path[issue.path.length - 1] as string;
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export class ContactSubmissionError extends Error {
  fieldErrors?: Record<string, string>;
  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

export async function submitContactInquiry(payload: {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  area?: string;
  message: string;
  source: string;
  locale: string;
}): Promise<void> {
  const res = await fetch("/api/contacts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-quickfix-csrf": "quickfix-valid",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    let fieldErrors: Record<string, string> | undefined;
    if (data.error?.details && typeof data.error.details === "object") {
      fieldErrors = {};
      for (const [k, v] of Object.entries(data.error.details)) {
        const field = k.split(".").pop() || k;
        fieldErrors[field] = String(v);
      }
    }
    throw new ContactSubmissionError(
      data.error?.message || "Failed to submit request.",
      fieldErrors
    );
  }
}
