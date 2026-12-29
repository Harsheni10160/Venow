import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { AuthServiceError } from "@/lib/auth/service";

export function getRequestClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export function getRequestUserAgent(request: NextRequest): string | null {
  return request.headers.get("user-agent")?.trim() || null;
}

export function authErrorResponse(error: unknown) {
  if (error instanceof AuthServiceError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        fieldErrors: error.fieldErrors ?? {},
      },
      { status: error.status }
    );
  }

  console.error("[VENOW Auth API Error]", error);
  return NextResponse.json(
    { error: "An unexpected authentication error occurred. Please try again." },
    { status: 500 }
  );
}

