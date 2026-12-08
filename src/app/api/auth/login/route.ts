import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { sendVerificationOTPEmail } from "@/lib/mail";
import { User } from "@/models/User";
import { Token } from "@/models/Token";

const loginSchema = z.object({
  identifier: z.string().min(1).optional(),
  email: z.string().min(1).optional(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    const rawIdentifier = (
      parsed.data?.identifier ||
      parsed.data?.email ||
      ""
    )
      .toLowerCase()
      .trim();

    if (!parsed.success || !rawIdentifier) {
      return NextResponse.json(
        { error: "Email/Username and password are required." },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      $or: [{ email: rawIdentifier }, { username: rawIdentifier }],
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Your account has been suspended or disabled." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    // Require email OTP verification for Owners who haven't verified yet
    const isOwner = user.role === "Owner" || user.role === "SHOP_OWNER";
    if (isOwner && !user.isVerified && user.email) {
      const otp = crypto.randomInt(100000, 999999).toString();
      await Token.updateMany(
        { userId: user._id, type: "EMAIL_VERIFICATION", used: false },
        { used: true }
      );
      await Token.create({
        userId: user._id,
        token: otp,
        type: "EMAIL_VERIFICATION",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      });
      const mailResult = await sendVerificationOTPEmail(
        user.email,
        user.name,
        otp
      );
      if (!mailResult.sent) {
        console.log(
          `[RetailPro OTP Fallback] Verification OTP for ${user.email}: ${otp}`
        );
      }

      return NextResponse.json(
        {
          requiresVerification: true,
          email: user.email,
          emailSent: mailResult.sent,
          error: mailResult.sent
            ? "Please verify your email with the OTP sent to your inbox."
            : "Account requires email verification, but the OTP email could not be delivered (SMTP error). Check server logs for the OTP.",
        },
        { status: 403 }
      );
    }

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      businessId: user.businessId?.toString(),
      requirePasswordChange: Boolean(user.requirePasswordChange),
    });

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        businessId: user.businessId,
        isVerified: user.isVerified,
        requirePasswordChange: Boolean(user.requirePasswordChange),
      },
    });
  } catch (error) {
    console.log("Login error:", error);
    const message =
      error instanceof Error &&
      (error.message.includes("MONGODB_URI") ||
        error.name.startsWith("Mongo"))
        ? `Database error: ${error.message}`
        : error instanceof Error
          ? error.message || "Login failed."
          : "Login failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
