import { NextResponse } from "next/server";
import { getCurrentAuthSession } from "@/lib/auth/session";

export async function GET() {
  const auth = await getCurrentAuthSession();
  if (!auth) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    user: {
      id: auth.user.id,
      email: auth.user.email,
      fullName: auth.user.fullName,
      firstName: auth.user.firstName,
      jobRole: auth.user.jobRole,
      emailVerified: Boolean(auth.user.emailVerifiedAt),
      onboardingCompleted: Boolean(auth.user.onboardingCompletedAt),
    },
    company: auth.company,
    role: auth.role,
  });
}

