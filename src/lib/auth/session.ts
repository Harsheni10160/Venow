import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { CompanyRole } from "@prisma/client";
import {
  AUTH_COOKIE_NAME,
  SESSION_TTL_REMEMBER_MS,
  SESSION_TTL_STANDARD_MS,
} from "@/lib/auth/constants";
import { generateOpaqueToken, hashToken } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export interface AuthenticatedContext {
  sessionId: string;
  rememberMe: boolean;
  user: {
    id: string;
    email: string;
    fullName: string;
    firstName: string;
    jobRole: string | null;
    phoneNumber: string | null;
    emailVerifiedAt: Date | null;
    onboardingCompletedAt: Date | null;
  };
  company: {
    id: string;
    name: string;
    slug: string;
  };
  role: CompanyRole;
}

export function buildSessionCookieOptions(rememberMe: boolean) {
  return {
    name: AUTH_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe
      ? { maxAge: Math.floor(SESSION_TTL_REMEMBER_MS / 1000) }
      : {}),
  };
}

export async function createAuthSession(params: {
  userId: string;
  companyId: string;
  rememberMe: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const ttlMs = params.rememberMe
    ? SESSION_TTL_REMEMBER_MS
    : SESSION_TTL_STANDARD_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  await prisma.session.create({
    data: {
      tokenHash,
      userId: params.userId,
      companyId: params.companyId,
      rememberMe: params.rememberMe,
      expiresAt,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ? params.userAgent.slice(0, 255) : null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set({
    ...buildSessionCookieOptions(params.rememberMe),
    value: rawToken,
  });

  return { rawToken, expiresAt };
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentAuthSession(): Promise<AuthenticatedContext | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  await io();
  const now = new Date();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          firstName: true,
          jobRole: true,
          phoneNumber: true,
          emailVerifiedAt: true,
          onboardingCompletedAt: true,
          memberships: {
            select: {
              companyId: true,
              role: true,
              isDefault: true,
            },
          },
        },
      },
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  if (!session || session.revokedAt !== null || session.expiresAt <= now) {
    return null;
  }

  const membership =
    session.user.memberships.find((m) => m.companyId === session.companyId) ??
    session.user.memberships[0];

  if (!membership) {
    return null;
  }

  return {
    sessionId: session.id,
    rememberMe: session.rememberMe,
    user: {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      firstName: session.user.firstName,
      jobRole: session.user.jobRole,
      phoneNumber: session.user.phoneNumber,
      emailVerifiedAt: session.user.emailVerifiedAt,
      onboardingCompletedAt: session.user.onboardingCompletedAt,
    },
    company: session.company,
    role: membership.role,
  };
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  await clearSessionCookie();
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/**
 * Enforces an authenticated session for onboarding/welcome screens.
 */
export async function requireVerifiedAuthSession(
  returnPath = "/workspace"
): Promise<AuthenticatedContext> {
  const auth = await getCurrentAuthSession();
  if (!auth) {
    redirect(`/login?next=${encodeURIComponent(returnPath)}`);
  }
  return auth;
}

/**
 * Enforces authenticated + onboarded session for /workspace.
 */
export async function requireWorkspaceAuth(): Promise<AuthenticatedContext> {
  const auth = await requireVerifiedAuthSession("/workspace");
  if (!auth.user.onboardingCompletedAt) {
    redirect("/welcome");
  }
  return auth;
}

