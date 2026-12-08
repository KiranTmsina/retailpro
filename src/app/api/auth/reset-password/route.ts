import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Token } from "@/models/Token";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, otp, token, password } = await req.json();
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    await connectDB();

    let tokenDoc = null;
    if (email && otp) {
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return NextResponse.json(
          { error: "Invalid email or OTP." },
          { status: 400 }
        );
      }
      tokenDoc = await Token.findOne({
        userId: user._id,
        token: otp.toString().trim(),
        type: "PASSWORD_RESET",
        used: false,
        expiresAt: { $gt: new Date() },
      });
    } else if (token) {
      tokenDoc = await Token.findOne({
        token,
        type: "PASSWORD_RESET",
        used: false,
        expiresAt: { $gt: new Date() },
      });
    }

    if (!tokenDoc) {
      return NextResponse.json(
        { error: "Invalid or expired reset OTP/token." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    await User.findByIdAndUpdate(tokenDoc.userId, {
      passwordHash,
      requirePasswordChange: false,
    });

    tokenDoc.used = true;
    await tokenDoc.save();

    return NextResponse.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
