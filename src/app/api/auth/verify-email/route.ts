import { NextResponse, type NextRequest } from "next/server";
import {
  authErrorResponse,
  getRequestClientIp,
  getRequestUserAgent,
} from "@/lib/auth/http";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { verifyEmailByToken } from "@/lib/auth/service";
import { createAuthSession } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  const ip = getRequestClientIp(request);
  const limit = checkRateLimit(`verify-email:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const token =
      body && typeof (body as { token?: unknown }).token === "string"
        ? (body as { token: string }).token
        : "";

    const verified = await verifyEmailByToken(token);

    await createAuthSession({
      userId: verified.user.id,
      companyId: verified.companyId,
      rememberMe: false,
      ipAddress: ip,
      userAgent: getRequestUserAgent(request),
    });

    const redirectTo = verified.user.onboardingCompletedAt
      ? "/welcome-back"
      : "/welcome";

    return NextResponse.json({
      ok: true,
      redirectTo,
      firstName: verified.user.firstName,
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

