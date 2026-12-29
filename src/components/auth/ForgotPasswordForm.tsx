"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthNotice } from "@/components/auth/AuthNotice";
import {
  forgotPasswordSchema,
  formatZodFieldErrors,
} from "@/lib/auth/validation";

export function ForgotPasswordForm() {
  const [workEmail, setWorkEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<{
    message: string;
    emailConfigured: boolean;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = forgotPasswordSchema.safeParse({ workEmail });
    if (!parsed.success) {
      setFieldError(formatZodFieldErrors(parsed.error).workEmail);
      return;
    }

    setFieldError(undefined);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workEmail }),
      });
      const data = await response.json();

      if (!response.ok) {
        setFieldError(data.fieldErrors?.workEmail);
        setFormError(data.error || "Unable to process password reset request.");
        return;
      }

      setOutcome({
        message: data.message,
        emailConfigured: Boolean(data.emailConfigured),
      });
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (outcome) {
    return (
      <div className="space-y-5">
        <AuthNotice
          tone={outcome.emailConfigured ? "success" : "warning"}
          title={
            outcome.emailConfigured
              ? "Check your inbox"
              : "Email delivery not configured"
          }
        >
          <p>{outcome.message}</p>
        </AuthNotice>

        <Link
          href="/login"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#151518] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/30"
        >
          <span>Return to login</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError ? <AuthNotice tone="error">{formError}</AuthNotice> : null}

      <AuthField
        id="forgot-work-email"
        name="workEmail"
        type="email"
        label="Work email"
        autoComplete="email"
        required
        placeholder="alex@apexmfg.com"
        value={workEmail}
        onChange={(e) => {
          setWorkEmail(e.target.value);
          if (fieldError) setFieldError(undefined);
        }}
        error={fieldError}
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending reset link…</span>
          </>
        ) : (
          <>
            <span>Send reset link</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

