import { z } from "zod";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./constants";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function extractFirstName(fullName: string): string {
  const trimmed = fullName.trim().replace(/\s+/g, " ");
  if (!trimmed) return "there";
  return trimmed.split(" ")[0] ?? trimmed;
}

export function slugifyCompany(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "workspace";
}

export const passwordPolicySchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`
  )
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.");

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name (at least 2 characters).")
      .max(120, "Full name is too long."),
    workEmail: z
      .string()
      .trim()
      .email("Enter a valid work email address.")
      .max(254, "Email address is too long.")
      .transform(normalizeEmail),
    companyName: z
      .string()
      .trim()
      .min(2, "Enter your company name (at least 2 characters).")
      .max(120, "Company name is too long."),
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Confirm your password."),
    jobRole: z
      .string()
      .trim()
      .max(80, "Job role must be 80 characters or fewer.")
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
    phoneNumber: z
      .string()
      .trim()
      .max(24, "Phone number must be 24 characters or fewer.")
      .optional()
      .refine(
        (val) => !val || /^[+\d\s().-]{7,24}$/.test(val),
        "Enter a valid phone number."
      )
      .transform((val) => (val && val.length > 0 ? val : undefined)),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  workEmail: z
    .string()
    .trim()
    .email("Enter a valid work email address.")
    .transform(normalizeEmail),
  password: z.string().min(1, "Enter your password.").max(PASSWORD_MAX_LENGTH),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  workEmail: z
    .string()
    .trim()
    .email("Enter a valid work email address.")
    .transform(normalizeEmail),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Invalid or missing reset token."),
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const resendVerificationSchema = z.object({
  workEmail: z
    .string()
    .trim()
    .email("Enter a valid work email address.")
    .transform(normalizeEmail),
});

export function formatZodFieldErrors(
  error: z.ZodError
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

