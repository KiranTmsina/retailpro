import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Token } from "@/models/Token";
import { setSessionCookie } from "@/lib/auth";
import { sendVerificationOTPEmail } from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const { email, otp, resend } = await req.json();
    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (resend) {
      await Token.updateMany(
        { userId: user._id, type: "EMAIL_VERIFICATION", used: false },
        { used: true }
      );
      const newOtp = crypto.randomInt(100000, 999999).toString();
      await Token.create({
        userId: user._id,
        token: newOtp,
        type: "EMAIL_VERIFICATION",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      });
      const mailResult = await sendVerificationOTPEmail(
        user.email!,
        user.name,
        newOtp
      );
      if (!mailResult.sent) {
        console.log(
          `[RetailPro OTP Fallback] Verification OTP for ${user.email}: ${newOtp}`
        );
      }
      return NextResponse.json({
        emailSent: mailResult.sent,
        message: mailResult.sent
          ? "A new OTP has been sent."
          : "New OTP generated, but email delivery failed (SMTP error). Check server logs for the OTP.",
      });
    }

    if (!otp) {
      return NextResponse.json({ error: "OTP is required" }, { status: 400 });
    }

    const tokenDoc = await Token.findOne({
      userId: user._id,
      token: otp.toString().trim(),
      type: "EMAIL_VERIFICATION",
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    user.isVerified = true;
    user.status = "Active";
    await user.save();

    tokenDoc.used = true;
    await tokenDoc.save();

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      businessId: user.businessId?.toString(),
      requirePasswordChange: user.requirePasswordChange,
    });

    return NextResponse.json({
      message: "Email verified successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log("Verify OTP error:", error);
    return NextResponse.json(
      { error: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}
