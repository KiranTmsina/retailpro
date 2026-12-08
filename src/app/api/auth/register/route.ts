import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { hashPassword } from "@/lib/auth";
import { sendVerificationOTPEmail } from "@/lib/mail";
import { User } from "@/models/User";
import { Business } from "@/models/Business";
import { Subscription } from "@/models/Subscription";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { Token } from "@/models/Token";

const registerSchema = z.object({
  ownerName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  businessName: z.string().min(2),
  phone: z.string().min(7),
  address: z.string().min(2),
  businessType: z.string().min(2),
  panVatNumber: z.string().optional(),
  planCode: z.enum(["BASIC", "STANDARD", "PREMIUM"]).optional(),
  billingCycle: z.enum(["MONTHLY", "YEARLY"]).optional(),
});

function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.toLowerCase().trim();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);
    const baseUsername = email
      .split("@")[0]
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 16);
    const username = `${baseUsername || "owner"}.${crypto
      .randomBytes(2)
      .toString("hex")}`;

    const user = await User.create({
      name: data.ownerName,
      username,
      email,
      passwordHash,
      role: "SHOP_OWNER",
      isVerified: false,
      status: "Pending",
      requirePasswordChange: false,
      isActive: true,
    });

    const business = await Business.create({
      businessName: data.businessName,
      customName: data.businessName,
      ownerName: data.ownerName,
      email,
      phone: data.phone,
      address: data.address,
      businessType: data.businessType,
      panVatNumber: data.panVatNumber || "",
      status: "ACTIVE",
      ownerId: user._id,
    });

    user.businessId = business._id;
    await user.save();

    const planCode = data.planCode || "BASIC";
    const billingCycle = data.billingCycle || "MONTHLY";
    const plan = await SubscriptionPlan.findOne({ code: planCode });
    const amount =
      billingCycle === "YEARLY"
        ? (plan?.monthlyPrice ? plan.monthlyPrice * 10 : plan?.yearlyPrice || 4990)
        : plan?.monthlyPrice || 499;

    await Subscription.create({
      businessId: business._id,
      planCode,
      billingCycle,
      status: "PENDING",
      amount,
    });

    const otp = generateOtp();
    await Token.create({
      userId: user._id,
      token: otp,
      type: "EMAIL_VERIFICATION",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    const mailResult = await sendVerificationOTPEmail(
      email,
      data.ownerName,
      otp
    );
    if (!mailResult.sent) {
      console.log(`[RetailPro OTP Fallback] Verification OTP for ${email}: ${otp}`);
    }

    return NextResponse.json(
      {
        requiresVerification: true,
        email,
        emailSent: mailResult.sent,
        message: mailResult.sent
          ? "Verification OTP sent to your email."
          : "Account created, but verification email could not be delivered (SMTP error). Check server logs for the OTP.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("Register error:", error);
    const message =
      error instanceof Error &&
      (error.message.includes("MONGODB_URI") ||
        error.name.startsWith("Mongo"))
        ? `Database error: ${error.message}`
        : error instanceof Error
          ? error.message || "Failed to register account."
          : "Failed to register account.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
