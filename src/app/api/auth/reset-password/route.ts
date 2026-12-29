import { NextResponse, type NextRequest } from "next/server";
import { authErrorResponse, getRequestClientIp } from "@/lib/auth/http";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { resetPasswordWithToken } from "@/lib/auth/service";

export async function POST(request: NextRequest) {
  const ip = getRequestClientIp(request);
  const limit = checkRateLimit(`reset-password:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many password reset attempts. Try again in ${limit.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    await resetPasswordWithToken(body);

    return NextResponse.json({
      ok: true,
      message:
        "Your password has been updated and active sessions have been signed out.",
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

