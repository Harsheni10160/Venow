import { NextResponse, type NextRequest } from "next/server";
import { getAppUrl } from "@/lib/auth/config";
import { authErrorResponse, getRequestClientIp } from "@/lib/auth/http";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { requestPasswordReset } from "@/lib/auth/service";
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

    const ipLimit = checkRateLimit(`forgot-ip:${ip}`, 10, 15 * 60 * 1000);
    const emailLimit = checkRateLimit(
      `forgot-email:${emailKey}`,
      5,
      15 * 60 * 1000
    );

    if (!ipLimit.allowed || !emailLimit.allowed) {
      return NextResponse.json(
        {
          ok: true,
          emailConfigured: true,
          message:
            "If an account exists for that work email, a password reset link has been sent.",
        },
        { status: 200 }
      );
    }

    const result = await requestPasswordReset({
      input: body,
      appUrl: getAppUrl(request.nextUrl.origin),
    });

    if (!result.emailConfigured) {
      return NextResponse.json({
        ok: true,
        emailConfigured: false,
        message:
          "Password reset emails cannot be sent because no email provider is configured in this environment.",
      });
    }

    return NextResponse.json({
      ok: true,
      emailConfigured: true,
      message:
        "If an account exists for that work email, a password reset link has been sent.",
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

