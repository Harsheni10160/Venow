import { NextResponse, type NextRequest } from "next/server";
import { getAppUrl } from "@/lib/auth/config";
import { authErrorResponse, getRequestClientIp } from "@/lib/auth/http";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { resendVerificationForEmail } from "@/lib/auth/service";
import { normalizeEmail } from "@/lib/auth/validation";

export async function POST(request: NextRequest) {
  const ip = getRequestClientIp(request);

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const emailKey =
      typeof (body as { workEmail?: unknown }).workEmail === "string"
        ? normalizeEmail((body as { workEmail: string }).workEmail)
        : "unknown";

    const limit = checkRateLimit(
      `resend-verify:${ip}:${emailKey}`,
      5,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Please wait ${limit.retryAfterSeconds}s before requesting another verification email.`,
        },
        { status: 429 }
      );
    }

    const result = await resendVerificationForEmail({
      input: body,
      appUrl: getAppUrl(request.nextUrl.origin),
    });

    if (!result.emailConfigured) {
      return NextResponse.json({
        ok: true,
        emailConfigured: false,
        emailSent: false,
        message:
          "Email delivery is not configured in this environment. Configure RESEND_API_KEY or SMTP credentials to send verification links.",
      });
    }

    return NextResponse.json({
      ok: true,
      emailConfigured: true,
      emailSent: result.sent,
      message: result.alreadyVerified
        ? "This work email is already verified. You can sign in."
        : "If an unverified account matches this work email, a fresh verification link has been sent.",
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

