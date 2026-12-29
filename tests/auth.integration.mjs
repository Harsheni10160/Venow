import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import test from "node:test";
import { PrismaClient } from "@prisma/client";

// Load local .env if DATABASE_URL isn't already exported
if (!process.env.DATABASE_URL && fs.existsSync(".env")) {
  for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(?:"([^"]*)"|(.*))$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2] ?? match[3] ?? "";
    }
  }
}

const prisma = new PrismaClient();

function startMockSmtpServer() {
  const messages = [];
  const server = net.createServer((socket) => {
    let buffer = "";
    let inData = false;
    let currentData = "";

    socket.write("220 venow-test-smtp ESMTP\r\n");

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      while (true) {
        if (inData) {
          const endIdx = buffer.indexOf("\r\n.\r\n");
          if (endIdx === -1) break;
          currentData += buffer.slice(0, endIdx);
          buffer = buffer.slice(endIdx + 5);
          inData = false;
          messages.push(currentData.replace(/=\r\n/g, "").replace(/=3D/g, "="));
          currentData = "";
          socket.write("250 2.0.0 Ok\r\n");
        } else {
          const lineEnd = buffer.indexOf("\r\n");
          if (lineEnd === -1) break;
          const line = buffer.slice(0, lineEnd);
          buffer = buffer.slice(lineEnd + 2);
          const upper = line.toUpperCase();

          if (upper.startsWith("EHLO") || upper.startsWith("HELO")) {
            socket.write("250-venow-test-smtp\r\n250 AUTH PLAIN LOGIN\r\n");
          } else if (upper.startsWith("AUTH PLAIN")) {
            socket.write("235 2.7.0 Authentication successful\r\n");
          } else if (upper.startsWith("AUTH LOGIN")) {
            socket.write("334 VXNlcm5hbWU6\r\n");
          } else if (upper.startsWith("MAIL FROM") || upper.startsWith("RCPT TO")) {
            socket.write("250 2.1.0 Ok\r\n");
          } else if (upper === "DATA") {
            inData = true;
            socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
          } else if (upper === "QUIT") {
            socket.write("221 2.0.0 Bye\r\n");
            socket.end();
          } else if (upper.startsWith("NOOP") || upper.startsWith("RSET")) {
            socket.write("250 2.0.0 Ok\r\n");
          } else {
            socket.write("334 UGFzc3dvcmQ6\r\n");
          }
        }
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({
        port: typeof addr === "object" && addr ? addr.port : 0,
        messages,
        close: () =>
          new Promise((r) => {
            server.closeAllConnections?.();
            server.close(() => r());
          }),
      });
    });
  });
}

async function startNextServer(port, extraEnv = {}) {
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
    {
      env: {
        ...process.env,
        APP_URL: `http://127.0.0.1:${port}`,
        ...extraEnv,
      },
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    }
  );
  child.stderr.on("data", (d) => process.stderr.write(`[next:${port}] ${d}`));

  const stop = () =>
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        try {
          process.kill(-child.pid, "SIGKILL");
        } catch {}
        resolve();
      }, 2000);
      child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        clearTimeout(timer);
        resolve();
      }
    });

  const baseUrl = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${baseUrl}/get-started`);
      if (res.status < 500) {
        return { baseUrl, stop };
      }
    } catch {
      // Wait for startup
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  await stop();
  throw new Error(`Next server failed to start on port ${port}`);
}

function extractCookie(setCookieHeader, name) {
  if (!setCookieHeader) return null;
  const regex = new RegExp(`${name}=([^;]+)`);
  const match = setCookieHeader.match(regex);
  return match ? match[1] : null;
}

test("VENOW complete auth lifecycle (unconfigured email + configured SMTP end-to-end)", async () => {
  const testRunId = crypto.randomBytes(4).toString("hex");
  const email1 = `unconfigured-${testRunId}@venow-test.com`;
  const email2 = `buyer-${testRunId}@venow-test.com`;
  const password = `VenowTest!${testRunId}`;
  const newPassword = `VenowReset!${testRunId}9`;

  const smtp = await startMockSmtpServer();

  try {
  // 1. Test server WITHOUT email/SMTP configured: signup still succeeds & grants immediate session
  const unconfiguredServer = await startNextServer(3026, {
    RESEND_API_KEY: "",
    SMTP_HOST: "",
    SMTP_USER: "",
    SMTP_PASS: "",
    EMAIL_FROM: "",
  });

  try {
    const resSignup = await fetch(`${unconfiguredServer.baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Taylor Unconfigured",
        workEmail: email1,
        companyName: `Test Co ${testRunId}`,
        password,
        confirmPassword: password,
      }),
    });
    assert.equal(resSignup.status, 201);
    const body1 = await resSignup.json();
    assert.equal(body1.ok, true);
    assert.equal(body1.redirectTo, "/welcome");
    const cookie1 = extractCookie(resSignup.headers.get("set-cookie"), "venow_session");
    assert.ok(cookie1, "Signup should immediately issue HttpOnly session cookie");
    assert.match(resSignup.headers.get("set-cookie") || "", /HttpOnly/i);
    assert.equal(smtp.messages.length, 0, "Signup must not send verification emails");

    const meRes = await fetch(`${unconfiguredServer.baseUrl}/api/auth/me`, {
      headers: { Cookie: `venow_session=${cookie1}` },
    });
    assert.equal(meRes.status, 200);
    const meJson = await meRes.json();
    assert.equal(meJson.user.email, email1);
    assert.equal(meJson.user.emailVerified, false);
  } finally {
    await unconfiguredServer.stop();
  }

  // 2. Test full flow with Google OAuth configured & local SMTP server (for password recovery)
  const server = await startNextServer(3027, {
    RESEND_API_KEY: "",
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String(smtp.port),
    SMTP_SECURE: "false",
    SMTP_USER: "test-user",
    SMTP_PASS: "test-pass",
    EMAIL_FROM: "VENOW <no-reply@venow.local>",
    GOOGLE_CLIENT_ID: "test-google-client-id.apps.googleusercontent.com",
    GOOGLE_CLIENT_SECRET: "test-google-client-secret",
  });

  try {
    const { baseUrl } = server;

    // A. Protected routes reject unauthenticated requests
    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    const unauthWorkspace = await fetch(`${baseUrl}/workspace`, {
      redirect: "manual",
    });
    assert.equal(unauthWorkspace.status, 307);
    assert.match(
      unauthWorkspace.headers.get("location") || "",
      /\/login\?next=%2Fworkspace/
    );

    // A2. Google OAuth initiates PKCE + state cookie & rejects invalid callback state
    const googleStart = await fetch(`${baseUrl}/api/auth/google`, {
      redirect: "manual",
    });
    assert.equal(googleStart.status, 307);
    const googleLocation = googleStart.headers.get("location") || "";
    assert.match(googleLocation, /^https:\/\/accounts\.google\.com\/o\/oauth2\/v2\/auth/);
    assert.match(googleLocation, /code_challenge_method=S256/);
    assert.match(googleStart.headers.get("set-cookie") || "", /venow_google_oauth=/);

    const badCallback = await fetch(
      `${baseUrl}/api/auth/google/callback?code=fake&state=tampered`,
      { redirect: "manual" }
    );
    assert.equal(badCallback.status, 307);
    assert.match(
      badCallback.headers.get("location") || "",
      /\/login\?error=oauth_state_invalid/
    );

    // B. Validation errors on missing / mismatched signup fields
    const badSignup = await fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "A",
        workEmail: "not-an-email",
        companyName: "",
        password: "weak",
        confirmPassword: "different",
      }),
    });
    assert.equal(badSignup.status, 400);
    const badSignupBody = await badSignup.json();
    assert.ok(badSignupBody.fieldErrors.fullName);
    assert.ok(badSignupBody.fieldErrors.workEmail);
    assert.ok(badSignupBody.fieldErrors.companyName);
    assert.ok(badSignupBody.fieldErrors.password);
    assert.ok(badSignupBody.fieldErrors.confirmPassword);

    // C. Register new user & workspace -> immediate authenticated session & /welcome
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Jordan Mercer",
        workEmail: email2,
        companyName: `Mercer Foundry ${testRunId}`,
        password,
        confirmPassword: password,
        jobRole: "Procurement Director",
        phoneNumber: "+1 555 201 9988",
      }),
    });
    assert.equal(signupRes.status, 201);
    const signupData = await signupRes.json();
    assert.equal(signupData.ok, true);
    assert.equal(signupData.redirectTo, "/welcome");
    assert.equal(smtp.messages.length, 0, "No verification email should be sent on signup");

    const sessionCookie1 = extractCookie(
      signupRes.headers.get("set-cookie"),
      "venow_session"
    );
    assert.ok(sessionCookie1);
    assert.match(signupRes.headers.get("set-cookie") || "", /HttpOnly/i);

    // D. Duplicate registration rejected
    const dupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Jordan Mercer",
        workEmail: email2.toUpperCase(),
        companyName: "Another Co",
        password,
        confirmPassword: password,
      }),
    });
    assert.equal(dupRes.status, 409);

    // E. Verify password is hashed in DB, verification token is NOT generated, emailVerifiedAt stays null, & user is OWNER
    const dbUser = await prisma.user.findUnique({
      where: { email: email2 },
      include: {
        memberships: { include: { company: true } },
        verificationTokens: true,
      },
    });
    assert.ok(dbUser);
    assert.notEqual(dbUser.passwordHash, password);
    assert.match(dbUser.passwordHash || "", /^\$2[ab]\$/);
    assert.equal(dbUser.emailVerifiedAt, null);
    assert.equal(dbUser.verificationTokens.length, 0);
    assert.equal(dbUser.memberships[0]?.role, "OWNER");
    assert.equal(dbUser.memberships[0]?.company.name, `Mercer Foundry ${testRunId}`);

    // F. Unverified email/password user can also log in directly without email verification restriction
    const directLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workEmail: email2, password }),
    });
    assert.equal(directLogin.status, 200);
    const directLoginBody = await directLogin.json();
    assert.equal(directLoginBody.redirectTo, "/welcome");

    // G. New user sees Welcome New User screen (with accurate unverified status wording)
    const welcomeHtml = await (
      await fetch(`${baseUrl}/welcome`, {
        headers: { Cookie: `venow_session=${sessionCookie1}` },
      })
    ).text();
    assert.match(welcomeHtml, /Welcome to VENOW, Jordan\./);
    assert.match(welcomeHtml, /Your procurement workspace starts here\./);
    assert.match(welcomeHtml, /Account active/);
    assert.doesNotMatch(welcomeHtml, /Work email verified/);

    // /workspace blocks un-onboarded users via Next.js streaming redirect to /welcome (no workspace HTML leaked)
    const preOnboardWs = await fetch(`${baseUrl}/workspace`, {
      headers: { Cookie: `venow_session=${sessionCookie1}` },
      redirect: "manual",
    });
    const preOnboardBody = await preOnboardWs.text();
    assert.ok(
      preOnboardWs.status === 307 ||
        (preOnboardWs.status === 200 &&
          preOnboardBody.includes("NEXT_REDIRECT") &&
          preOnboardBody.includes("/welcome") &&
          !preOnboardBody.includes("Workspace module ready")),
      "Un-onboarded session must redirect to /welcome without rendering workspace modules"
    );

    // Complete onboarding (simulates Continue to workspace setup)
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { onboardingCompletedAt: new Date() },
    });

    // Returning user hitting /welcome redirects to /workspace (never repeats new-user screen)
    const repeatWelcome = await fetch(`${baseUrl}/welcome`, {
      headers: { Cookie: `venow_session=${sessionCookie1}` },
      redirect: "manual",
    });
    const repeatWelcomeBody = await repeatWelcome.text();
    assert.ok(
      repeatWelcome.status === 307 ||
        (repeatWelcome.status === 200 &&
          repeatWelcomeBody.includes("NEXT_REDIRECT") &&
          repeatWelcomeBody.includes("/workspace") &&
          !repeatWelcomeBody.includes("Your procurement workspace starts here.")),
      "Returning user must redirect away from /welcome without rendering new-user copy"
    );

    // Workspace renders authenticated user & company without the auth LightTunnel backdrop
    const wsRes = await fetch(`${baseUrl}/workspace`, {
      headers: { Cookie: `venow_session=${sessionCookie1}` },
    });
    assert.equal(wsRes.status, 200);
    const wsHtml = await wsRes.text();
    assert.match(wsHtml, new RegExp(`Mercer Foundry ${testRunId}`));
    assert.ok(
      !wsHtml.includes("auth-light-tunnel-backdrop"),
      "Authenticated workspace must not render auth LightTunnel backdrop"
    );

    // I. Logout revokes session server-side
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: `venow_session=${sessionCookie1}` },
    });
    assert.equal(logoutRes.status, 200);

    const postLogoutMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `venow_session=${sessionCookie1}` },
    });
    assert.equal(postLogoutMe.status, 401);

    // J. Invalid password rejected
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workEmail: email2, password: "WrongPassword123!" }),
    });
    assert.equal(badLogin.status, 401);

    // K. Returning user login -> Welcome Back screen
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workEmail: email2,
        password,
        rememberMe: true,
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.redirectTo, "/welcome-back");
    const sessionCookie2 = extractCookie(
      loginRes.headers.get("set-cookie"),
      "venow_session"
    );
    assert.ok(sessionCookie2);
    assert.match(loginRes.headers.get("set-cookie") || "", /Max-Age=2592000/i);

    const welcomeBackHtml = await (
      await fetch(`${baseUrl}/welcome-back`, {
        headers: { Cookie: `venow_session=${sessionCookie2}` },
      })
    ).text();
    assert.match(welcomeBackHtml, /Welcome back, Jordan\./);
    assert.match(welcomeBackHtml, /Your procurement workspace is ready\./);

    // L. Forgot password returns identical generic response for unknown vs known emails
    const unknownForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workEmail: `unknown-${testRunId}@venow-test.com` }),
    });
    assert.equal(unknownForgot.status, 200);
    const unknownForgotBody = await unknownForgot.json();

    const knownForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workEmail: email2 }),
    });
    assert.equal(knownForgot.status, 200);
    const knownForgotBody = await knownForgot.json();
    assert.equal(knownForgotBody.message, unknownForgotBody.message);

    // Extract reset token from latest SMTP email
    const resetEmail = smtp.messages[smtp.messages.length - 1];
    const resetMatch = resetEmail.match(
      /\/reset-password\?token=([A-Za-z0-9_-]+)/
    );
    assert.ok(resetMatch, "Reset token should be present in email");
    const resetToken = decodeURIComponent(resetMatch[1]);

    // Verify expired reset token is rejected
    const expiredRaw = "expired_token_test_value_123456";
    const expiredHash = crypto
      .createHash("sha256")
      .update(expiredRaw)
      .digest("hex");
    await prisma.passwordResetToken.create({
      data: {
        tokenHash: expiredHash,
        userId: dbUser.id,
        expiresAt: new Date(Date.now() - 60_000),
      },
    });
    const expiredRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: expiredRaw,
        password: newPassword,
        confirmPassword: newPassword,
      }),
    });
    assert.equal(expiredRes.status, 400);

    // Reset password with valid single-use token
    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: resetToken,
        password: newPassword,
        confirmPassword: newPassword,
      }),
    });
    assert.equal(resetRes.status, 200);

    // Reusing the reset token fails
    const reuseReset = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: resetToken,
        password: newPassword,
        confirmPassword: newPassword,
      }),
    });
    assert.equal(reuseReset.status, 400);

    // Prior session was invalidated on password reset
    const staleMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `venow_session=${sessionCookie2}` },
    });
    assert.equal(staleMe.status, 401);

    // Old password rejected, new password succeeds
    const oldPwLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workEmail: email2, password }),
    });
    assert.equal(oldPwLogin.status, 401);

    const newPwLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workEmail: email2, password: newPassword }),
    });
    assert.equal(newPwLogin.status, 200);

    // M. Public auth pages render LightTunnel backdrop; homepage remains clean
    for (const path of ["/get-started", "/signup", "/login", "/forgot-password"]) {
      const pageRes = await fetch(`${baseUrl}${path}`);
      assert.equal(pageRes.status, 200, `Expected 200 for ${path}`);
      const html = await pageRes.text();
      assert.ok(
        html.includes("auth-light-tunnel-backdrop") &&
          html.includes("light-tunnel-canvas"),
        `Expected shared LightTunnel backdrop on ${path}`
      );
    }

    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(
      !homeHtml.includes("auth-light-tunnel-backdrop"),
      "Homepage must not render auth LightTunnel backdrop"
    );
  } finally {
    await server.stop();
  }
  } finally {
    const testUsers = await prisma.user.findMany({
      where: { email: { in: [email1, email2] } },
      include: { memberships: true },
    });
    const companyIds = testUsers.flatMap((u) =>
      u.memberships.map((m) => m.companyId)
    );
    await prisma.user.deleteMany({ where: { email: { in: [email1, email2] } } });
    if (companyIds.length) {
      await prisma.company.deleteMany({ where: { id: { in: companyIds } } });
    }
    await smtp.close();
    await prisma.$disconnect();
  }
});

