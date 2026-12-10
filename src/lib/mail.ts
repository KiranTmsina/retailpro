import nodemailer from "nodemailer";

export function createTransporter() {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.replace(/\s+/g, "").trim();

  if (!user || !pass) {
    return null;
  }

  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);

  if (host) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

export interface MailResult {
  sent: boolean;
  error?: string;
}

async function sendMail(
  to: string,
  subject: string,
  html: string,
  options?: { from?: string; replyTo?: string }
): Promise<MailResult> {
  const transporter = createTransporter();
  if (!transporter) {
    const msg = `EMAIL_USER/EMAIL_PASS not configured. Skipped email to ${to}: ${subject}`;
    console.warn(`[RetailPro Mail] ${msg}`);
    return { sent: false, error: msg };
  }

  const from = options?.from || process.env.EMAIL_FROM || process.env.EMAIL_USER;
  try {
    await transporter.sendMail({
      from,
      to,
      ...(options?.replyTo ? { replyTo: options.replyTo } : {}),
      subject,
      html,
    });
    return { sent: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to send email";
    console.error(`[RetailPro Mail Error] Failed sending to ${to}:`, err);
    return { sent: false, error: msg };
  }
}

export async function sendVerificationOTPEmail(
  to: string,
  name: string,
  otp: string
): Promise<MailResult> {
  return sendMail(
    to,
    "Your RetailPro Email Verification OTP",
    `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #1A1A1A; margin-bottom: 12px;">Verify Your Email, ${name}</h2>
      <p style="color: #475569; line-height: 1.6;">Use the following 6-digit One-Time Password (OTP) to verify your RetailPro business account:</p>
      <div style="margin: 24px 0; padding: 16px; background-color: #F7F7F8; border: 1px dashed #FF4B26; border-radius: 10px; text-align: center;">
        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1A1A1A;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 13px;">This OTP expires in 15 minutes. If you did not register for RetailPro, please ignore this email.</p>
    </div>
    `
  );
}

export async function sendPasswordResetOTPEmail(
  to: string,
  name: string,
  otp: string
): Promise<MailResult> {
  return sendMail(
    to,
    "Your RetailPro Password Reset OTP",
    `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #1A1A1A; margin-bottom: 12px;">Password Reset OTP</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${name}, use the following 6-digit OTP to reset your RetailPro Owner password:</p>
      <div style="margin: 24px 0; padding: 16px; background-color: #F7F7F8; border: 1px dashed #FF4B26; border-radius: 10px; text-align: center;">
        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1A1A1A;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 13px;">This single-use OTP expires in 15 minutes. If you did not request a password reset, please ignore this email.</p>
    </div>
    `
  );
}

export async function sendVerificationEmail(
  to: string,
  name: string,
  token: string,
  origin = ""
) {
  const baseUrl = origin.replace(/\/+$/, "");
  const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${token}`;

  await sendMail(
    to,
    "Verify your RetailPro account",
    `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #1A1A1A; margin-bottom: 12px;">Welcome to RetailPro, ${name}!</h2>
      <p style="color: #475569; line-height: 1.6;">Please verify your email address to activate your RetailPro account and access your business dashboard.</p>
      <a href="${verifyUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background-color: #FF4B26; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">Verify Email Address</a>
      <p style="color: #64748b; font-size: 13px;">This link expires in 24 hours. If you did not create an account, you can ignore this email.</p>
    </div>
    `
  );
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  token: string,
  origin = ""
) {
  const baseUrl = origin.replace(/\/+$/, "");
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  await sendMail(
    to,
    "Reset your RetailPro password",
    `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #1A1A1A; margin-bottom: 12px;">Password Reset Request</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${name}, we received a request to reset your RetailPro password.</p>
      <a href="${resetUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background-color: #FF4B26; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">Reset Password</a>
      <p style="color: #64748b; font-size: 13px;">This single-use link expires in 1 hour. If you did not request a password reset, please ignore this email.</p>
    </div>
    `
  );
}

export async function sendPaymentConfirmationEmail(
  to: string,
  name: string,
  planName: string,
  amount: number,
  transactionId: string
) {
  await sendMail(
    to,
    `Payment Confirmed - RetailPro ${planName} Plan`,
    `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #1A1A1A; margin-bottom: 12px;">Payment Confirmed</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${name}, your eSewa payment of <strong>NPR ${amount.toLocaleString()}</strong> for the <strong>${planName}</strong> plan has been verified.</p>
      <p style="color: #475569; font-size: 14px;">Transaction ID: <code>${transactionId}</code></p>
      <p style="color: #16A34A; font-weight: 600; margin-top: 16px;">Your subscription is now Active.</p>
    </div>
    `
  );
}

export async function sendSubscriptionExpiryReminderEmail(
  to: string,
  name: string,
  planName: string,
  expiryDate: string
) {
  await sendMail(
    to,
    `Subscription Expiry Reminder - RetailPro`,
    `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #1A1A1A; margin-bottom: 12px;">Subscription Expiring Soon</h2>
      <p style="color: #475569; line-height: 1.6;">Hi ${name}, your <strong>${planName}</strong> subscription is scheduled to expire on <strong>${expiryDate}</strong>.</p>
      <p style="color: #475569;">Renew your plan in the RetailPro dashboard to avoid any interruption to your POS and inventory operations.</p>
    </div>
    `
  );
}
