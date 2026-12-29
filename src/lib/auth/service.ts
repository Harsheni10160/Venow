import "server-only";
import crypto from "crypto";
import {
  PASSWORD_RESET_TOKEN_TTL_MS,
  VERIFICATION_TOKEN_TTL_MS,
} from "@/lib/auth/constants";
import {
  generateOpaqueToken,
  hashToken,
  isEmailProviderConfigured,
} from "@/lib/auth/config";
import {
  equalizePasswordTiming,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";
import {
  extractFirstName,
  forgotPasswordSchema,
  loginSchema,
  normalizeEmail,
  resendVerificationSchema,
  resetPasswordSchema,
  signupSchema,
  slugifyCompany,
} from "@/lib/auth/validation";
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "@/lib/email";
import { prisma } from "@/lib/prisma";

export class AuthServiceError extends Error {
  readonly code:
    | "VALIDATION_ERROR"
    | "DUPLICATE_EMAIL"
    | "INVALID_CREDENTIALS"
    | "EMAIL_UNVERIFIED"
    | "INVALID_OR_EXPIRED_TOKEN";
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    code: AuthServiceError["code"],
    message: string,
    status: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function generateUniqueCompanySlug(companyName: string): Promise<string> {
  const base = slugifyCompany(companyName);
  const existing = await prisma.company.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!existing) return base;

  for (let i = 0; i < 5; i++) {
    const suffix = crypto.randomBytes(3).toString("hex");
    const candidate = `${base}-${suffix}`;
    const clash = await prisma.company.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!clash) return candidate;
  }

  return `${base}-${Date.now().toString(36)}`;
}

export async function registerUserAndWorkspace(params: {
  input: unknown;
}): Promise<{
  userId: string;
  email: string;
  firstName: string;
  companyId: string;
  companyName: string;
}> {
  const parsed = signupSchema.safeParse(params.input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "_form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Please check the highlighted fields.",
      400,
      fieldErrors
    );
  }

  const data = parsed.data;
  const existingUser = await prisma.user.findUnique({
    where: { email: data.workEmail },
    select: { id: true },
  });

  if (existingUser) {
    throw new AuthServiceError(
      "DUPLICATE_EMAIL",
      "An account with this work email already exists. Log in or reset your password instead.",
      409,
      { workEmail: "An account with this work email already exists." }
    );
  }

  const passwordHash = await hashPassword(data.password);
  const firstName = extractFirstName(data.fullName);
  const companySlug = await generateUniqueCompanySlug(data.companyName);

  const created = await prisma.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: data.companyName,
        slug: companySlug,
      },
    });

    const user = await tx.user.create({
      data: {
        email: data.workEmail,
        fullName: data.fullName,
        firstName,
        passwordHash,
        jobRole: data.jobRole ?? null,
        phoneNumber: data.phoneNumber ?? null,
        lastLoginAt: new Date(),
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

    return { user, company };
  });

  return {
    userId: created.user.id,
    email: created.user.email,
    firstName: created.user.firstName,
    companyId: created.company.id,
    companyName: created.company.name,
  };
}

export async function resendVerificationForEmail(params: {
  input: unknown;
  appUrl: string;
}): Promise<{
  emailConfigured: boolean;
  sent: boolean;
  alreadyVerified: boolean;
}> {
  const parsed = resendVerificationSchema.safeParse(params.input);
  if (!parsed.success) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Enter a valid work email address.",
      400,
      { workEmail: "Enter a valid work email address." }
    );
  }

  const emailConfigured = isEmailProviderConfigured();
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.workEmail },
    include: {
      memberships: {
        where: { isDefault: true },
        include: { company: true },
        take: 1,
      },
    },
  });

  // Generic success for non-existent accounts to avoid email enumeration.
  if (!user) {
    return { emailConfigured, sent: emailConfigured, alreadyVerified: false };
  }

  if (user.emailVerifiedAt) {
    return { emailConfigured, sent: false, alreadyVerified: true };
  }

  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

  await prisma.$transaction([
    prisma.verificationToken.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    prisma.verificationToken.create({
      data: {
        tokenHash,
        userId: user.id,
        email: user.email,
        expiresAt,
      },
    }),
  ]);

  const companyName = user.memberships[0]?.company.name ?? "your workspace";
  const verifyUrl = `${params.appUrl}/verify-email?token=${encodeURIComponent(
    rawToken
  )}`;

  const result = await sendVerificationEmail({
    to: user.email,
    firstName: user.firstName,
    companyName,
    verifyUrl,
  });

  return {
    emailConfigured: result.configured,
    sent: result.sent,
    alreadyVerified: false,
  };
}

export async function verifyEmailByToken(rawToken: string): Promise<{
  user: {
    id: string;
    email: string;
    firstName: string;
    onboardingCompletedAt: Date | null;
  };
  companyId: string;
}> {
  const trimmed = rawToken.trim();
  if (!trimmed) {
    throw new AuthServiceError(
      "INVALID_OR_EXPIRED_TOKEN",
      "Verification link is missing or invalid.",
      400
    );
  }

  const tokenHash = hashToken(trimmed);
  const now = new Date();

  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash },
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

  if (!record || record.consumedAt !== null || record.expiresAt <= now) {
    throw new AuthServiceError(
      "INVALID_OR_EXPIRED_TOKEN",
      "This verification link is invalid or has expired. Request a new verification email.",
      400
    );
  }

  const membership = record.user.memberships[0];
  if (!membership) {
    throw new AuthServiceError(
      "INVALID_OR_EXPIRED_TOKEN",
      "Workspace membership could not be resolved for this account.",
      400
    );
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    const claimed = await tx.verificationToken.updateMany({
      where: {
        id: record.id,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      data: { consumedAt: now },
    });

    if (claimed.count !== 1) {
      throw new AuthServiceError(
        "INVALID_OR_EXPIRED_TOKEN",
        "This verification link has already been used.",
        400
      );
    }

    await tx.verificationToken.updateMany({
      where: { userId: record.userId, consumedAt: null },
      data: { consumedAt: now },
    });

    return tx.user.update({
      where: { id: record.userId },
      data: {
        emailVerifiedAt: record.user.emailVerifiedAt ?? now,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        onboardingCompletedAt: true,
      },
    });
  });

  return {
    user: updatedUser,
    companyId: membership.companyId,
  };
}

export async function authenticateWithCredentials(input: unknown): Promise<{
  userId: string;
  email: string;
  firstName: string;
  companyId: string;
  rememberMe: boolean;
  redirectTo: "/welcome" | "/welcome-back";
}> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "_form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Enter your work email and password.",
      400,
      fieldErrors
    );
  }

  const { workEmail, password, rememberMe } = parsed.data;
  const user = await prisma.user.findUnique({
    where: { email: workEmail },
    include: {
      memberships: {
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
        take: 1,
      },
    },
  });

  if (!user || !user.passwordHash) {
    await equalizePasswordTiming(password);
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Invalid work email or password.",
      401
    );
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  if (!passwordValid) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Invalid work email or password.",
      401
    );
  }

  const membership = user.memberships[0];
  if (!membership) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Invalid work email or password.",
      401
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    companyId: membership.companyId,
    rememberMe,
    redirectTo: user.onboardingCompletedAt ? "/welcome-back" : "/welcome",
  };
}

export async function requestPasswordReset(params: {
  input: unknown;
  appUrl: string;
}): Promise<{
  emailConfigured: boolean;
  delivered: boolean;
}> {
  const parsed = forgotPasswordSchema.safeParse(params.input);
  if (!parsed.success) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Enter a valid work email address.",
      400,
      { workEmail: "Enter a valid work email address." }
    );
  }

  const emailConfigured = isEmailProviderConfigured();
  const user = await prisma.user.findUnique({
    where: { email: normalizeEmail(parsed.data.workEmail) },
    select: { id: true, email: true, firstName: true },
  });

  // Always avoid revealing whether an account exists.
  if (!user || !emailConfigured) {
    return { emailConfigured, delivered: false };
  }

  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
      },
    }),
  ]);

  const resetUrl = `${params.appUrl}/reset-password?token=${encodeURIComponent(
    rawToken
  )}`;

  const sendResult = await sendPasswordResetEmail({
    to: user.email,
    firstName: user.firstName,
    resetUrl,
  });

  return {
    emailConfigured: sendResult.configured,
    delivered: sendResult.sent,
  };
}

export async function resetPasswordWithToken(input: unknown): Promise<{
  userId: string;
}> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "_form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Please check your password reset inputs.",
      400,
      fieldErrors
    );
  }

  const { token, password } = parsed.data;
  const tokenHash = hashToken(token);
  const now = new Date();

  const existingToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, consumedAt: true, expiresAt: true },
  });

  if (
    !existingToken ||
    existingToken.consumedAt !== null ||
    existingToken.expiresAt <= now
  ) {
    throw new AuthServiceError(
      "INVALID_OR_EXPIRED_TOKEN",
      "This password reset link is invalid or has expired.",
      400
    );
  }

  const passwordHash = await hashPassword(password);

  await prisma.$transaction(async (tx) => {
    const claimed = await tx.passwordResetToken.updateMany({
      where: {
        id: existingToken.id,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      data: { consumedAt: now },
    });

    if (claimed.count !== 1) {
      throw new AuthServiceError(
        "INVALID_OR_EXPIRED_TOKEN",
        "This password reset link has already been used.",
        400
      );
    }

    await tx.passwordResetToken.updateMany({
      where: { userId: existingToken.userId, consumedAt: null },
      data: { consumedAt: now },
    });

    await tx.user.update({
      where: { id: existingToken.userId },
      data: { passwordHash },
    });

    await tx.session.updateMany({
      where: { userId: existingToken.userId, revokedAt: null },
      data: { revokedAt: now },
    });
  });

  return { userId: existingToken.userId };
}

export async function completeNewUserOnboarding(userId: string): Promise<void> {
  const now = new Date();
  await prisma.user.updateMany({
    where: { id: userId, onboardingCompletedAt: null },
    data: { onboardingCompletedAt: now },
  });
}

