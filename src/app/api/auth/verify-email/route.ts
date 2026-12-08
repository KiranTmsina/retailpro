import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Token } from "@/models/Token";
import { User } from "@/models/User";

export async function GET(req: NextRequest) {
  const tokenStr = req.nextUrl.searchParams.get("token");
  if (!tokenStr) {
    return NextResponse.redirect(new URL("/login?error=invalid_token", req.url));
  }

  await connectDB();
  const tokenDoc = await Token.findOne({
    token: tokenStr,
    type: "EMAIL_VERIFICATION",
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!tokenDoc) {
    return NextResponse.redirect(new URL("/login?error=expired_token", req.url));
  }

  await User.findByIdAndUpdate(tokenDoc.userId, {
    isVerified: true,
    status: "Active",
  });
  tokenDoc.used = true;
  await tokenDoc.save();

  return NextResponse.redirect(new URL("/login?verified=1", req.url));
}
