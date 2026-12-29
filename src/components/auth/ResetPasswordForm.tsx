"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/constants";
import {
  formatZodFieldErrors,
  resetPasswordSchema,
} from "@/lib/auth/validation";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (!token) {
    return (
      <div className="space-y-4">
        <AuthNotice tone="error" title="Invalid password reset link">
          This reset link is missing a valid token. Request a new password reset
          email below.
        </AuthNotice>
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200"
        >
          <span>Request new reset link</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="space-y-5">
        <AuthNotice tone="success" title="Password updated">
          Your password has been reset and all prior sessions have been signed
          out. You can now sign in with your new password.
        </AuthNotice>
        <Link
          href="/login"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200"
        >
          <span>Sign in to VENOW</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const checks = [
    {
      label: `At least ${PASSWORD_MIN_LENGTH} characters`,
      met: password.length >= PASSWORD_MIN_LENGTH,
    },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
    {
      label: "Passwords match",
      met: password.length > 0 && password === confirmPassword,
    },
  ];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const payload = { token, password, confirmPassword };
    const parsed = resetPasswordSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(data.error || "Unable to reset your password.");
        return;
      }

      setCompleted(true);
    } catch {
      setFormError("Network error while resetting password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError ? <AuthNotice tone="error">{formError}</AuthNotice> : null}

      <AuthField
        id="reset-password"
        name="password"
        label="New password"
        isPassword
        autoComplete="new-password"
        required
        placeholder="Create a new password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (fieldErrors.password) {
            setFieldErrors((prev) => ({ ...prev, password: "" }));
          }
        }}
        error={fieldErrors.password || undefined}
      />

      <AuthField
        id="reset-confirm-password"
        name="confirmPassword"
        label="Confirm new password"
        isPassword
        autoComplete="new-password"
        required
        placeholder="Confirm your new password"
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value);
          if (fieldErrors.confirmPassword) {
            setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
          }
        }}
        error={fieldErrors.confirmPassword || undefined}
      />

      <ul
        aria-label="Password requirements"
        className="grid grid-cols-1 gap-1.5 rounded-xl border border-white/10 bg-[#0C0C0E] px-3.5 py-3 text-xs sm:grid-cols-2"
      >
        {checks.map((item) => (
          <li
            key={item.label}
            className={`flex items-center gap-2 ${
              item.met ? "text-[#10B981]" : "text-[#71717A]"
            }`}
          >
            <Check
              className={`h-3.5 w-3.5 shrink-0 ${
                item.met ? "opacity-100" : "opacity-35"
              }`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Updating password…</span>
          </>
        ) : (
          <>
            <span>Reset password</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

