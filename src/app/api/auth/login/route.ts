import { NextResponse, type NextRequest } from "next/server";
import {
  authErrorResponse,
  getRequestClientIp,
  getRequestUserAgent,
} from "@/lib/auth/http";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { authenticateWithCredentials } from "@/lib/auth/service";
import { createAuthSession } from "@/lib/auth/session";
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

    const rawEmail =
      typeof (body as { workEmail?: unknown }).workEmail === "string"
        ? normalizeEmail((body as { workEmail: string }).workEmail)
        : "unknown";

    const ipLimit = checkRateLimit(`login:ip:${ip}`, 20, 15 * 60 * 1000);
    const emailLimit = checkRateLimit(
      `login:email:${rawEmail}`,
      10,
      15 * 60 * 1000
    );

    if (!ipLimit.allowed || !emailLimit.allowed) {
      const wait = Math.max(
        ipLimit.retryAfterSeconds,
        emailLimit.retryAfterSeconds
      );
      return NextResponse.json(
        {
          error: `Too many sign-in attempts. Try again in ${wait}s.`,
        },
        { status: 429 }
      );
    }

    const authResult = await authenticateWithCredentials(body);

    await createAuthSession({
      userId: authResult.userId,
      companyId: authResult.companyId,
      rememberMe: authResult.rememberMe,
      ipAddress: ip,
      userAgent: getRequestUserAgent(request),
    });

    return NextResponse.json({
      ok: true,
      redirectTo: authResult.redirectTo,
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

