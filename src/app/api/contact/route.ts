import { NextRequest, NextResponse } from "next/server";
import { createTransporter } from "@/lib/mail";

const CONTACT_RECIPIENT = "retailpro.noreply@gmail.com";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Full name, email address, and message are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const gmailUser = process.env.EMAIL_USER?.trim();
    const transporter = createTransporter();

    if (!transporter || !gmailUser) {
      console.log(
        "[Contact API Error] Nodemailer transporter not initialized. Check EMAIL_USER and EMAIL_PASS in .env."
      );
      return NextResponse.json(
        {
          error:
            "Email service is not configured on the server. Please contact support directly.",
        },
        { status: 500 }
      );
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");

    const info = await transporter.sendMail({
      from: gmailUser,
      to: CONTACT_RECIPIENT,
      replyTo: email,
      subject: `RetailPro Contact Form: ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #1A1A1A; margin-bottom: 16px;">New Contact Inquiry</h2>
          <p style="color: #4B5563; margin: 4px 0;"><strong>Name:</strong> ${safeName}</p>
          <p style="color: #4B5563; margin: 4px 0;"><strong>Reply-To Email:</strong> ${safeEmail}</p>
          <div style="margin-top: 16px; padding: 16px; background-color: #F7F7F8; border-radius: 8px; color: #1A1A1A; line-height: 1.6;">
            ${safeMessage}
          </div>
        </div>
      `,
    });

    console.log(
      `[Contact API] Message sent to ${CONTACT_RECIPIENT} (replyTo: ${email}, messageId: ${info.messageId})`
    );

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully.",
    });
  } catch (err: unknown) {
    const errorObj = err as {
      message?: string;
      code?: string;
      command?: string;
      responseCode?: number;
      response?: string;
    };

    console.log("[Contact API Nodemailer Error]", {
      message: errorObj?.message,
      code: errorObj?.code,
      command: errorObj?.command,
      responseCode: errorObj?.responseCode,
      response: errorObj?.response,
      rawError: err,
    });

    return NextResponse.json(
      {
        error:
          errorObj?.code === "EAUTH"
            ? "Email authentication failed. Check Gmail App Password configuration."
            : "Failed to send message. Please try again later.",
      },
      { status: 500 }
    );
  }
}
