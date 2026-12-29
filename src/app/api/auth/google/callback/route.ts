import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  getAppUrl,
  getGoogleOAuthCredentials,
  verifyHmacPayload,
} from "@/lib/auth/config";
import { GOOGLE_OAUTH_COOKIE_NAME } from "@/lib/auth/constants";
import { getRequestClientIp, getRequestUserAgent } from "@/lib/auth/http";
import { createAuthSession } from "@/lib/auth/session";
import {
  extractFirstName,
  normalizeEmail,
  slugifyCompany,
} from "@/lib/auth/validation";
import { prisma } from "@/lib/prisma";

interface OAuthStateCookie {
  state: string;
  codeVerifier: string;
  exp: number;
}

function redirectLoginError(request: NextRequest, code: string) {
  const url = new URL("/login", request.url);
  url.searchParams.set("error", code);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const creds = getGoogleOAuthCredentials();
  if (!creds) {
    return redirectLoginError(request, "google_not_configured");
  }

  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get(GOOGLE_OAUTH_COOKIE_NAME)?.value;
  cookieStore.set({
    name: GOOGLE_OAUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  if (!rawStateCookie) {
    return redirectLoginError(request, "oauth_state_invalid");
  }

  const statePayload = verifyHmacPayload<OAuthStateCookie>(rawStateCookie);
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");

  if (
    !statePayload ||
    !code ||
    !state ||
    Date.now() > statePayload.exp ||
    state.length !== statePayload.state.length ||
    !crypto.timingSafeEqual(
      Buffer.from(state),
      Buffer.from(statePayload.state)
    )
  ) {
    return redirectLoginError(request, "oauth_state_invalid");
  }

  const appUrl = getAppUrl(request.nextUrl.origin);
  const redirectUri = `${appUrl}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: creds.clientId,
        client_secret: creds.clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: statePayload.codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return redirectLoginError(request, "oauth_exchange_failed");
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return redirectLoginError(request, "oauth_exchange_failed");
    }

    const userInfoRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return redirectLoginError(request, "oauth_profile_failed");
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!profile.sub || !profile.email || !profile.email_verified) {
      return redirectLoginError(request, "oauth_email_unverified");
    }

    const email = normalizeEmail(profile.email);
    const fullName = (profile.name || email.split("@")[0] || "VENOW User").trim();
    const firstName = extractFirstName(fullName);
    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      const existingOAuth = await tx.oAuthAccount.findUnique({
        where: {
          provider_providerAccountId: {
            provider: "google",
            providerAccountId: profile.sub!,
          },
        },
        include: {
          user: {
            include: {
              memberships: {
                orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
                take: 1,
              },
            },
          },
        },
      });

      if (existingOAuth && existingOAuth.user.memberships[0]) {
        const updatedUser = await tx.user.update({
          where: { id: existingOAuth.user.id },
          data: {
            emailVerifiedAt: existingOAuth.user.emailVerifiedAt ?? now,
            lastLoginAt: now,
          },
        });
        return {
          userId: updatedUser.id,
          companyId: existingOAuth.user.memberships[0].companyId,
          onboardingCompletedAt: updatedUser.onboardingCompletedAt,
        };
      }

      const existingUser = await tx.user.findUnique({
        where: { email },
        include: {
          memberships: {
            orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
            take: 1,
          },
        },
      });

      if (existingUser && existingUser.memberships[0]) {
        await tx.oAuthAccount.create({
          data: {
            provider: "google",
            providerAccountId: profile.sub!,
            userId: existingUser.id,
          },
        });
        const updatedUser = await tx.user.update({
          where: { id: existingUser.id },
          data: {
            emailVerifiedAt: existingUser.emailVerifiedAt ?? now,
            lastLoginAt: now,
          },
        });
        return {
          userId: updatedUser.id,
          companyId: existingUser.memberships[0].companyId,
          onboardingCompletedAt: updatedUser.onboardingCompletedAt,
        };
      }

      const companyName = `${firstName}'s Workspace`;
      const companySlug = `${slugifyCompany(companyName)}-${crypto
        .randomBytes(3)
        .toString("hex")}`;

      const company = await tx.company.create({
        data: {
          name: companyName,
          slug: companySlug,
        },
      });

      const user = await tx.user.create({
        data: {
          email,
          fullName,
          firstName,
          emailVerifiedAt: now,
          lastLoginAt: now,
        },
      });

      await tx.companyMembership.create({
        data: {
          userId: user.id,
          companyId: company.id,
          role: "OWNER",
          isDefault: true,
        },
      });

      await tx.oAuthAccount.create({
        data: {
          provider: "google",
          providerAccountId: profile.sub!,
          userId: user.id,
        },
      });

      return {
        userId: user.id,
        companyId: company.id,
        onboardingCompletedAt: user.onboardingCompletedAt,
      };
    });

    await createAuthSession({
      userId: result.userId,
      companyId: result.companyId,
      rememberMe: true,
      ipAddress: getRequestClientIp(request),
      userAgent: getRequestUserAgent(request),
    });

    return NextResponse.redirect(
      new URL(
        result.onboardingCompletedAt ? "/welcome-back" : "/welcome",
        request.url
      )
    );
  } catch (error) {
    console.error("[VENOW Google OAuth Callback Error]", error);
    return redirectLoginError(request, "oauth_exchange_failed");
  }
}

