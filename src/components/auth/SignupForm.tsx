"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { AuthField } from "@/components/auth/AuthField";
import { AuthNotice } from "@/components/auth/AuthNotice";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/constants";
import { formatZodFieldErrors, signupSchema } from "@/lib/auth/validation";

export function SignupForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = [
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

    const payload = {
      fullName,
      workEmail,
      companyName,
      password,
      confirmPassword,
      jobRole,
      phoneNumber,
    };

    const parsed = signupSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(
          data.error || "Unable to create your account. Please try again."
        );
        return;
      }

      router.push(data.redirectTo || "/welcome");
      router.refresh();
    } catch {
      setFormError(
        "Network error while creating your account. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError ? <AuthNotice tone="error">{formError}</AuthNotice> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          id="signup-full-name"
          name="fullName"
          label="Full name"
          autoComplete="name"
          required
          placeholder="Alex Mercer"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (fieldErrors.fullName) {
              setFieldErrors((prev) => ({ ...prev, fullName: "" }));
            }
          }}
          error={fieldErrors.fullName || undefined}
        />

        <AuthField
          id="signup-company-name"
          name="companyName"
          label="Company name"
          autoComplete="organization"
          required
          placeholder="Apex Manufacturing Inc."
          value={companyName}
          onChange={(e) => {
            setCompanyName(e.target.value);
            if (fieldErrors.companyName) {
              setFieldErrors((prev) => ({ ...prev, companyName: "" }));
            }
          }}
          error={fieldErrors.companyName || undefined}
        />
      </div>

      <AuthField
        id="signup-work-email"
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

      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          id="signup-password"
          name="password"
          label="Password"
          isPassword
          autoComplete="new-password"
          required
          placeholder="Create a strong password"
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
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          isPassword
          autoComplete="new-password"
          required
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
            }
          }}
          error={fieldErrors.confirmPassword || undefined}
        />
      </div>

      <ul
        aria-label="Password requirements"
        className="grid grid-cols-1 gap-1.5 rounded-xl border border-white/10 bg-[#0C0C0E] px-3.5 py-3 text-xs sm:grid-cols-2"
      >
        {passwordChecks.map((item) => (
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

      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          id="signup-job-role"
          name="jobRole"
          label="Job role"
          optional
          autoComplete="organization-title"
          placeholder="Procurement Manager"
          value={jobRole}
          onChange={(e) => {
            setJobRole(e.target.value);
            if (fieldErrors.jobRole) {
              setFieldErrors((prev) => ({ ...prev, jobRole: "" }));
            }
          }}
          error={fieldErrors.jobRole || undefined}
        />

        <AuthField
          id="signup-phone-number"
          name="phoneNumber"
          type="tel"
          label="Phone number"
          optional
          autoComplete="tel"
          placeholder="+1 (555) 234-5678"
          value={phoneNumber}
          onChange={(e) => {
            setPhoneNumber(e.target.value);
            if (fieldErrors.phoneNumber) {
              setFieldErrors((prev) => ({ ...prev, phoneNumber: "" }));
            }
          }}
          error={fieldErrors.phoneNumber || undefined}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Creating workspace…</span>
          </>
        ) : (
          <>
            <span>Create account</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

