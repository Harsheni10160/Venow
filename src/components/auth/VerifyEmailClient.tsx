"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthNotice } from "@/components/auth/AuthNotice";
import {
  formatZodFieldErrors,
  resendVerificationSchema,
} from "@/lib/auth/validation";

interface VerifyOutcome {
  ok: boolean;
  redirectTo?: string;
  error?: string;
}

// Deduplicate single-use token verification across React StrictMode double-mounts.
const inFlightVerifications = new Map<string, Promise<VerifyOutcome>>();

function verifyTokenOnce(token: string): Promise<VerifyOutcome> {
  const existing = inFlightVerifications.get(token);
  if (existing) return existing;

  const promise = fetch("/api/auth/verify-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  })
    .then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        return {
          ok: false,
          error: data.error || "Verification link is invalid or has expired.",
        };
      }
      return {
        ok: true,
        redirectTo: data.redirectTo || "/welcome",
      };
    })
    .catch(() => ({
      ok: false,
      error: "Network error while verifying your email.",
    }));

  inFlightVerifications.set(token, promise);
  return promise;
}

interface VerifyEmailClientProps {
  token: string;
  initialEmail?: string;
}

export function VerifyEmailClient({
  token,
  initialEmail = "",
}: VerifyEmailClientProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"verifying" | "verified" | "error" | "idle">(
    token ? "verifying" : "idle"
  );
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [redirectPath, setRedirectPath] = useState("/welcome");

  const [email, setEmail] = useState(initialEmail);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [resendState, setResendState] = useState<{
    tone: "success" | "warning" | "error";
    text: string;
  } | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;

    verifyTokenOnce(token).then((result) => {
      if (!active) return;
      if (result.ok) {
        const nextPath = result.redirectTo || "/welcome";
        setRedirectPath(nextPath);
        setStatus("verified");
        router.replace(nextPath);
        router.refresh();
      } else {
        setVerifyError(
          result.error || "Verification link is invalid or has expired."
        );
        setStatus("error");
      }
    });

    return () => {
      active = false;
    };
  }, [router, token]);

  const handleResend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResendState(null);

    const parsed = resendVerificationSchema.safeParse({ workEmail: email });
    if (!parsed.success) {
      setFieldError(formatZodFieldErrors(parsed.error).workEmail);
      return;
    }

    setFieldError(undefined);
    setResending(true);

    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workEmail: email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setResendState({
          tone: "error",
          text: data.error || "Unable to resend verification email.",
        });
        return;
      }

      setResendState({
        tone: data.emailConfigured ? "success" : "warning",
        text: data.message,
      });
    } catch {
      setResendState({
        tone: "error",
        text: "Network error while requesting verification email.",
      });
    } finally {
      setResending(false);
    }
  };

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <Loader2
          className="h-7 w-7 animate-spin text-[#FFFFFF]"
          aria-hidden="true"
        />
        <p className="mt-4 text-sm font-medium text-[#FFFFFF]">
          Verifying your work email…
        </p>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Preparing your VENOW workspace session.
        </p>
      </div>
    );
  }

  if (status === "verified") {
    return (
      <div className="space-y-4">
        <AuthNotice tone="success" title="Email verified">
          Your email address has been confirmed. Continuing to your workspace…
        </AuthNotice>
        <Link
          href={redirectPath}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200"
        >
          <span>Continue</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {status === "error" && verifyError ? (
        <AuthNotice tone="error" title="Verification failed">
          {verifyError}
        </AuthNotice>
      ) : (
        <AuthNotice tone="info">
          Enter your registered work email to receive a new verification link.
        </AuthNotice>
      )}

      {resendState ? (
        <AuthNotice tone={resendState.tone}>{resendState.text}</AuthNotice>
      ) : null}

      <form onSubmit={handleResend} noValidate className="space-y-4">
        <AuthField
          id="verify-work-email"
          name="workEmail"
          type="email"
          label="Work email"
          autoComplete="email"
          required
          placeholder="alex@apexmfg.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldError) setFieldError(undefined);
          }}
          error={fieldError}
        />

        <button
          type="submit"
          disabled={resending}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {resending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sending verification link…</span>
            </>
          ) : (
            <>
              <span>Send verification link</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

