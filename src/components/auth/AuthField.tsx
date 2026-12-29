"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  isPassword?: boolean;
}

export function AuthField({
  id,
  label,
  error,
  hint,
  optional = false,
  isPassword = false,
  className = "",
  ...inputProps
}: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") ||
    undefined;

  const resolvedType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : inputProps.type ?? "text";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-medium tracking-wide text-[#E4E4E7]"
        >
          {label}
        </label>
        {optional ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
            Optional
          </span>
        ) : null}
      </div>

      <div className="relative mt-1.5">
        <input
          {...inputProps}
          id={id}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`block min-h-11 w-full rounded-xl border bg-[#151518] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] disabled:cursor-not-allowed disabled:opacity-60 ${
            isPassword ? "pr-11" : ""
          } ${
            error
              ? "border-red-400/70 focus-visible:ring-red-400"
              : "border-white/12 hover:border-white/25 focus-visible:border-white/40"
          } ${className}`}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-1.5 my-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 text-xs text-[#71717A]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium text-red-400"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

