import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { signEmailActionToken } from "./crypto.js";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

let testCaptureFn = null;
let cachedTransportKey = "";
let cachedTransporter = null;

/**
 * Registers an in-memory email capture handler during tests to assert outgoing emails without SMTP.
 */
export function setEmailTestCapture(captureFn) {
  testCaptureFn = captureFn;
}

/**
 * Escapes HTML special characters so untrusted user input cannot inject markup into HTML emails.
 */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSmtpTransporter() {
  if (!env.smtpUser || !env.smtpPass) {
    return null;
  }
  const key = `${env.smtpHost}:${env.smtpPort}:${env.smtpUser}:${env.smtpPass}`;
  if (cachedTransporter && cachedTransportKey === key) {
    return cachedTransporter;
  }
  cachedTransporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
  cachedTransportKey = key;
  return cachedTransporter;
}

async function sendViaBrevo({ toEmail, toName, subject, htmlContent, textContent, replyTo }) {
  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      "api-key": env.brevoApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        email: env.emailFromAddress,
        name: env.emailFromName,
      },
      to: [{ email: toEmail, name: toName || toEmail }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      htmlContent,
      textContent,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Brevo API error (${response.status}): ${errorText}`);
  }
  return { sent: true, provider: "brevo" };
}

/**
 * Sends a transactional email using test capture, Gmail/SMTP via Nodemailer, or Brevo API.
 * Never throws; returns a diagnostic status object so API flows stay resilient.
 */
export async function sendEmail({ toEmail, toName, subject, htmlContent, textContent, replyTo }) {
  if (testCaptureFn) {
    await testCaptureFn({
      toEmail,
      toName,
      subject,
      htmlContent,
      textContent,
      replyTo,
    });
    return { sent: true, provider: "test-capture" };
  }

  if (!env.emailEnabled) {
    return { sent: false, provider: null, reason: "EMAIL_DISABLED" };
  }

  const transporter = getSmtpTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"${env.emailFromName}" <${env.emailFromAddress}>`,
        to: toName ? `"${toName}" <${toEmail}>` : toEmail,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text: textContent,
        html: htmlContent,
      });
      return { sent: true, provider: "smtp" };
    } catch (err) {
      console.error("[email] SMTP delivery failed:", err.message);
      return { sent: false, provider: "smtp", reason: err.message };
    }
  }

  if (env.brevoApiKey) {
    try {
      return await sendViaBrevo({
        toEmail,
        toName,
        subject,
        htmlContent,
        textContent,
        replyTo,
      });
    } catch (err) {
      console.error("[email] Brevo delivery failed:", err.message);
      return { sent: false, provider: "brevo", reason: err.message };
    }
  }

  console.warn(
    `[email] SMTP_PASS / BREVO_API_KEY not configured. Skipped sending "${subject}" to ${toEmail}.`
  );
  return {
    sent: false,
    provider: null,
    reason: "SMTP_CREDENTIALS_MISSING",
  };
}

function wrapEmailShell({ headerLabel, maxWidth = 560, bodyHtml }) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: ${maxWidth}px; margin: 0 auto; border: 2px solid #0b1120; background: #faf8f2; padding: 24px; color: #0b1120;">
      <div style="background: #2358c8; color: #ffffff; padding: 14px 18px; border: 2px solid #0b1120; margin-bottom: 18px;">
        <strong style="letter-spacing: 0.08em; text-transform: uppercase;">${escapeHtml(headerLabel)}</strong>
      </div>
      ${bodyHtml}
    </div>
  `;
}

/**
 * Notifies the club admin Gmail with full application details and signed one-click Approve/Reject links.
 */
export async function sendAdminMembershipNotificationEmail(application, { apiBaseUrl } = {}) {
  const adminEmail = env.adminNotificationEmail;
  if (!adminEmail) {
    return { sent: false, provider: null, reason: "ADMIN_EMAIL_MISSING" };
  }

  const originApiBase = (apiBaseUrl || `http://127.0.0.1:${env.port}/api/v1`).replace(/\/+$/, "");
  const portalAdminUrl = `${env.appBaseUrl.replace(/\/+$/, "")}/admin`;

  const approveToken = signEmailActionToken({
    applicationId: application.id,
    decision: "approved",
  });
  const rejectToken = signEmailActionToken({
    applicationId: application.id,
    decision: "rejected",
  });

  const approveUrl = `${originApiBase}/membership/applications/${encodeURIComponent(
    application.id
  )}/email-review?token=${encodeURIComponent(approveToken)}`;
  const rejectUrl = `${originApiBase}/membership/applications/${encodeURIComponent(
    application.id
  )}/email-review?token=${encodeURIComponent(rejectToken)}`;

  const actionVerb = application.isUpdate ? "Updated" : "New";
  const subject = `[IoT Club] ${actionVerb} Membership Application: ${application.fullName}`;

  const safeName = escapeHtml(application.fullName);
  const safeEmail = escapeHtml(application.email);
  const safeEnrollment = escapeHtml(application.enrollmentNumber || "Not provided");
  const safeYear = escapeHtml(application.yearOfStudy ? `${application.yearOfStudy}` : "1");
  const safeDept = escapeHtml(application.department || "School of Instrumentation");
  const safeTrack = escapeHtml(application.interestCategory);
  const safeFocus = escapeHtml(application.interestSubCategory);
  const safeConnect = application.connectTarget ? escapeHtml(application.connectTarget) : "";
  const safeStatement = escapeHtml(application.statement || "No statement provided.");

  const htmlContent = wrapEmailShell({
    headerLabel: "IoT Club · Admin Approval Request",
    maxWidth: 600,
    bodyHtml: `
      <h2 style="margin: 0 0 12px 0; font-size: 20px;">${actionVerb} Membership Application</h2>
      <p style="margin: 0 0 16px 0; line-height: 1.5;">
        A student submitted a membership request on the IoT Club portal. Review details below and approve or reject directly from this email or in the Admin Console.
      </p>
      <table style="width: 100%; border-collapse: collapse; background: #ffffff; border: 2px solid #0b1120; margin-bottom: 20px;">
        <tr><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Name</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${safeName}</td></tr>
        <tr><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Email</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${safeEmail}</td></tr>
        <tr><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Enrollment No.</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${safeEnrollment}</td></tr>
        <tr><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Year / Dept</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">Year ${safeYear} · ${safeDept}</td></tr>
        <tr><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Track &amp; Focus</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${safeTrack} — ${safeFocus}</td></tr>
        ${safeConnect ? `<tr><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Connect With</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">${safeConnect}</td></tr>` : ""}
        <tr><td style="padding: 8px 12px; font-weight: bold; vertical-align: top;">Why Join</td><td style="padding: 8px 12px; white-space: pre-wrap;">${safeStatement}</td></tr>
      </table>
      <div style="margin: 20px 0;">
        <a href="${approveUrl}" style="display: inline-block; background: #16a34a; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 20px; border: 2px solid #0b1120; margin-right: 10px;">APPROVE &amp; WHITELIST</a>
        <a href="${rejectUrl}" style="display: inline-block; background: #dc2626; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 20px; border: 2px solid #0b1120; margin-right: 10px;">REJECT</a>
        <a href="${portalAdminUrl}" style="display: inline-block; background: #f3cc30; color: #0b1120; text-decoration: none; font-weight: bold; padding: 12px 18px; border: 2px solid #0b1120;">OPEN ADMIN PORTAL</a>
      </div>
      <p style="font-size: 12px; color: #475569; margin-top: 18px;">
        One-click approval links expire in 7 days and automatically whitelist ${safeEmail} for member registration.
      </p>
    `,
  });

  const textContent = [
    `${actionVerb} IoT Club Membership Application`,
    `Name: ${application.fullName}`,
    `Email: ${application.email}`,
    `Enrollment: ${application.enrollmentNumber || "Not provided"}`,
    `Year: ${application.yearOfStudy || 1} | Dept: ${application.department || "School of Instrumentation"}`,
    `Track: ${application.interestCategory} - ${application.interestSubCategory}`,
    ...(application.connectTarget ? [`Connect With: ${application.connectTarget}`] : []),
    `Statement: ${application.statement || "No statement provided."}`,
    "",
    `Approve & Whitelist: ${approveUrl}`,
    `Reject: ${rejectUrl}`,
    `Admin Portal: ${portalAdminUrl}`,
  ].join("\n");

  const result = await sendEmail({
    toEmail: adminEmail,
    toName: env.bootstrapAdminName || "IoT Club Admin",
    subject,
    htmlContent,
    textContent,
    replyTo: application.email,
  });

  return {
    ...result,
    recipient: adminEmail,
  };
}

/**
 * Notifies an applicant when an admin approves their membership application so they can create an account at /register.
 */
export async function sendApplicantApprovedEmail(application) {
  const base = env.appBaseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams();
  if (application.email) params.set("email", application.email);
  if (application.fullName) params.set("name", application.fullName);
  const registerUrl = `${base}/register?${params.toString()}`;
  const subject = "IoT Club Membership Approved — Create Your Member Account";
  const safeName = escapeHtml(application.fullName);
  const safeEmail = escapeHtml(application.email);

  const htmlContent = wrapEmailShell({
    headerLabel: "IoT Club · DAVV School of Instrumentation",
    maxWidth: 560,
    bodyHtml: `
      <h2 style="margin: 0 0 12px 0; font-size: 20px;">Welcome aboard, ${safeName}!</h2>
      <p style="margin: 0 0 14px 0; line-height: 1.6;">
        Your IoT Club membership application has been approved. You&#39;re ready to create your member account.
      </p>
      <p style="margin: 0 0 18px 0; line-height: 1.6;">
        Your email (<strong>${safeEmail}</strong>) is now whitelisted. Use the link below to set your password and open your Member Portal dashboard:
      </p>
      <p style="margin: 0 0 18px 0;">
        <a href="${registerUrl}" style="display: inline-block; background: #1d4ed8; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 22px; border: 2px solid #0b1120;">Create your member account</a>
      </p>
      <p style="margin: 0; font-size: 13px; color: #475569;">
        Direct link: <a href="${registerUrl}">${escapeHtml(registerUrl)}</a>
      </p>
    `,
  });

  const textContent = [
    "Your IoT Club membership application has been approved. You're ready to create your member account.",
    "",
    `Create your member account: ${registerUrl}`,
  ].join("\n");

  const result = await sendEmail({
    toEmail: application.email,
    toName: application.fullName,
    subject,
    htmlContent,
    textContent,
  });

  return {
    ...result,
    recipient: application.email,
  };
}
