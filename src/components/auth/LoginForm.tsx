"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { formatZodFieldErrors, loginSchema } from "@/lib/auth/validation";

interface LoginFormProps {
  googleConfigured: boolean;
  initialErrorCode?: string;
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google Sign-In is not configured on this server yet.",
  oauth_state_invalid:
    "Your Google sign-in session expired or failed verification. Please try again.",
  oauth_exchange_failed:
    "Could not complete Google authentication. Please try again.",
  oauth_profile_failed:
    "Unable to retrieve your verified profile from Google.",
  oauth_email_unverified:
    "Your Google account email must be verified before accessing VENOW.",
};

export function LoginForm({
  googleConfigured,
  initialErrorCode,
}: LoginFormProps) {
  const router = useRouter();

  const [workEmail, setWorkEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(
    initialErrorCode
      ? OAUTH_ERROR_MESSAGES[initialErrorCode] ??
          "Authentication could not be completed. Please try again."
      : null
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const payload = { workEmail, password, rememberMe };
    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(data.error || "Unable to sign in. Please try again.");
        return;
      }

      router.push(data.redirectTo || "/welcome-back");
      router.refresh();
    } catch {
      setFormError(
        "Network error while signing in. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {formError ? (
        <AuthNotice tone="error">
          <p>{formError}</p>
        </AuthNotice>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthField
          id="login-work-email"
          name="workEmail"
          type="email"
          label="Work email"
          autoComplete="email"
          required
          placeholder="alex@apexmfg.com"
          value={workEmail}
          onChange={(e) => {
            setWorkEmail(e.target.value);
            if (fieldErrors.workEmail) {
              setFieldErrors((prev) => ({ ...prev, workEmail: "" }));
            }
          }}
          error={fieldErrors.workEmail || undefined}
        />

        <AuthField
          id="login-password"
          name="password"
          label="Password"
          isPassword
          autoComplete="current-password"
          required
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }
          }}
          error={fieldErrors.password || undefined}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#A1A1AA] select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-white/25 bg-[#151518] accent-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            />
            <span>Remember me for 30 days</span>
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#E4E4E7] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#FFFFFF] hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in…</span>
            </>
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="h-px flex-1 bg-white/10" />
        <span className="px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
          OR
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      {googleConfigured ? (
        <a
          href="/api/auth/google"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-[#151518] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/30 hover:bg-[#19191E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <GoogleMark />
          <span>Continue with Google</span>
        </a>
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#0C0C0E] px-4 py-3">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2.5 text-sm font-medium text-[#71717A]"
          >
            <GoogleMark />
            <span>Continue with Google</span>
          </button>
          <p className="mt-1.5 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#71717A]">
            Google OAuth not configured in environment
          </p>
        </div>
      )}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.5-4.8 9.5-7.3 0-.5-.1-.9-.1-1.3H12z"
      />
    </svg>
  );
}

