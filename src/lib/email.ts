import "server-only";
import nodemailer from "nodemailer";
import {
  getEmailProviderKind,
  type EmailProviderKind,
} from "@/lib/auth/config";

export interface EmailSendResult {
  sent: boolean;
  configured: boolean;
  provider: EmailProviderKind;
  error?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml(params: {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  footerNote: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#050505;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#111114;border:1px solid rgba(255,255,255,0.12);border-radius:16px;">
      <tr>
        <td style="padding:32px;">
          <div style="font-size:14px;font-weight:700;letter-spacing:0.22em;color:#ffffff;">VENOW</div>
          <p style="margin:24px 0 8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#a1a1aa;">
            ${escapeHtml(params.eyebrow)}
          </p>
          <h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;font-weight:600;color:#ffffff;">
            ${escapeHtml(params.heading)}
          </h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#a1a1aa;">
            ${escapeHtml(params.body)}
          </p>
          <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#ffffff;color:#08080b;font-size:14px;font-weight:600;text-decoration:none;">
            ${escapeHtml(params.ctaLabel)}
          </a>
          <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#71717a;">
            ${escapeHtml(params.footerNote)}
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function deliverEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailSendResult> {
  const provider = getEmailProviderKind();

  if (provider === "unconfigured") {
    console.warn(
      `[VENOW Auth Email] Email provider is not configured (set RESEND_API_KEY or SMTP_* and EMAIL_FROM). Skipping delivery to ${params.to} (${params.subject}).`
    );
    return {
      sent: false,
      configured: false,
      provider: "unconfigured",
      error:
        "Email service is not configured. Configure RESEND_API_KEY or SMTP credentials and EMAIL_FROM.",
    };
  }

  const from = process.env.EMAIL_FROM!.trim();

  if (provider === "resend") {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
      });

      if (!response.ok) {
        const message = await response.text().catch(() => "Resend API error");
        console.error("[VENOW Auth Email] Resend delivery failed:", response.status);
        return {
          sent: false,
          configured: true,
          provider: "resend",
          error: `Email delivery failed (${response.status}): ${message.slice(0, 140)}`,
        };
      }

      return { sent: true, configured: true, provider: "resend" };
    } catch (error) {
      console.error("[VENOW Auth Email] Resend request error:", error);
      return {
        sent: false,
        configured: true,
        provider: "resend",
        error: "Unable to reach email provider.",
      };
    }
  }

  try {
    const port = Number(process.env.SMTP_PORT || "587");
    const secure =
      process.env.SMTP_SECURE === "true" || port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port: Number.isFinite(port) ? port : 587,
      secure,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });

    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return { sent: true, configured: true, provider: "smtp" };
  } catch (error) {
    console.error("[VENOW Auth Email] SMTP delivery failed:", error);
    return {
      sent: false,
      configured: true,
      provider: "smtp",
      error: "SMTP delivery failed. Verify SMTP configuration.",
    };
  }
}

export async function sendVerificationEmail(params: {
  to: string;
  firstName: string;
  companyName: string;
  verifyUrl: string;
}): Promise<EmailSendResult> {
  const subject = "Verify your VENOW work email";
  const text = [
    `Hi ${params.firstName},`,
    "",
    `Verify your email address to activate your ${params.companyName} workspace on VENOW:`,
    params.verifyUrl,
    "",
    "This single-use link expires in 24 hours. If you did not create a VENOW account, you can safely ignore this message.",
  ].join("\n");

  const html = buildEmailHtml({
    eyebrow: "EMAIL VERIFICATION",
    heading: `Verify your email for ${params.companyName}`,
    body: `Hi ${params.firstName}, confirm your work email address to activate your VENOW procurement workspace.`,
    ctaLabel: "Verify work email",
    ctaUrl: params.verifyUrl,
    footerNote:
      "This single-use link expires in 24 hours. If you did not request this account, no action is needed.",
  });

  return deliverEmail({ to: params.to, subject, text, html });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  firstName: string;
  resetUrl: string;
}): Promise<EmailSendResult> {
  const subject = "Reset your VENOW password";
  const text = [
    `Hi ${params.firstName},`,
    "",
    "We received a request to reset the password for your VENOW account.",
    "Use this single-use link within 30 minutes to choose a new password:",
    params.resetUrl,
    "",
    "If you did not request a password reset, you can safely ignore this email.",
  ].join("\n");

  const html = buildEmailHtml({
    eyebrow: "PASSWORD RECOVERY",
    heading: "Reset your VENOW password",
    body: `Hi ${params.firstName}, use the link below to set a new password for your VENOW account. All active sessions will be signed out once reset.`,
    ctaLabel: "Reset password",
    ctaUrl: params.resetUrl,
    footerNote:
      "This single-use link expires in 30 minutes. If you did not request a password reset, no action is required.",
  });

  return deliverEmail({ to: params.to, subject, text, html });
}

