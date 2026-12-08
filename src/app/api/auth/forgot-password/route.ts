import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Token } from "@/models/Token";
import { sendPasswordResetOTPEmail } from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawIdentifier = (body.identifier || body.email || "")
      .toLowerCase()
      .trim();

    if (!rawIdentifier) {
      return NextResponse.json(
        { error: "Email or Username is required" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({
      $or: [{ email: rawIdentifier }, { username: rawIdentifier }],
    });

    if (!user) {
      return NextResponse.json(
        { error: "No account found with that Email or Username." },
        { status: 404 }
      );
    }

    const isStaff =
      user.role === "CASHIER" || user.role === "Cashier";

    // Staff password resets are handled directly by the Shop Owner in Team & Staff (no OTP/email)
    if (isStaff || !user.email) {
      return NextResponse.json({
        type: "STAFF",
        message:
          "Please contact your Shop Owner. They can directly set a new password for your account in Team & Staff.",
      });
    }

    // Owner / Super Admin Forgot Password -> Send 6-digit OTP via email
    await Token.updateMany(
      { userId: user._id, type: "PASSWORD_RESET", used: false },
      { used: true }
    );

    const otp = crypto.randomInt(100000, 999999).toString();
    await Token.create({
      userId: user._id,
      token: otp,
      type: "PASSWORD_RESET",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    const mailResult = await sendPasswordResetOTPEmail(
      user.email,
      user.name,
      otp
    );
    if (!mailResult.sent) {
      console.log(
        `[RetailPro OTP Fallback] Password reset OTP for ${user.email}: ${otp}`
      );
    }

    return NextResponse.json({
      type: "OWNER",
      email: user.email,
      emailSent: mailResult.sent,
      message: mailResult.sent
        ? `A 6-digit password reset OTP has been sent to ${user.email}.`
        : "Password reset OTP generated, but email delivery failed (SMTP error). Check server logs for the OTP.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Failed to process request." },
      { status: 500 }
    );
  }
}
