import { NextResponse, type NextRequest } from "next/server";
import {
  authErrorResponse,
  getRequestClientIp,
  getRequestUserAgent,
} from "@/lib/auth/http";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { registerUserAndWorkspace } from "@/lib/auth/service";
import { createAuthSession } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  const ip = getRequestClientIp(request);
  const limit = checkRateLimit(`signup:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many registration attempts. Try again in ${limit.retryAfterSeconds}s.`,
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

    const result = await registerUserAndWorkspace({
      input: body,
    });

    await createAuthSession({
      userId: result.userId,
      companyId: result.companyId,
      rememberMe: false,
      ipAddress: ip,
      userAgent: getRequestUserAgent(request),
    });

    return NextResponse.json(
      {
        ok: true,
        email: result.email,
        firstName: result.firstName,
        companyName: result.companyName,
        redirectTo: "/welcome",
      },
      { status: 201 }
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}

