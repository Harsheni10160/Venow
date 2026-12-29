import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  generateOpaqueToken,
  getAppUrl,
  getGoogleOAuthCredentials,
  signHmacPayload,
} from "@/lib/auth/config";
import {
  GOOGLE_OAUTH_COOKIE_NAME,
  OAUTH_STATE_TTL_MS,
} from "@/lib/auth/constants";

export async function GET(request: NextRequest) {
  const creds = getGoogleOAuthCredentials();
  if (!creds) {
    return NextResponse.redirect(
      new URL("/login?error=google_not_configured", request.url)
    );
  }

  const state = generateOpaqueToken();
  const codeVerifier = generateOpaqueToken();
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const signedState = signHmacPayload({
    state,
    codeVerifier,
    exp: Date.now() + OAUTH_STATE_TTL_MS,
  });

  const cookieStore = await cookies();
  cookieStore.set({
    name: GOOGLE_OAUTH_COOKIE_NAME,
    value: signedState,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(OAUTH_STATE_TTL_MS / 1000),
  });

  const appUrl = getAppUrl(request.nextUrl.origin);
  const redirectUri = `${appUrl}/api/auth/google/callback`;

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", creds.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  return NextResponse.redirect(authUrl);
}

