import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Business } from "@/models/Business";
import { Subscription } from "@/models/Subscription";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const user = await User.findById(session.userId)
    .select("-passwordHash")
    .lean();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  let business = null;
  let subscription = null;
  if (user.businessId) {
    business = await Business.findById(user.businessId).lean();
    subscription = await Subscription.findOne({ businessId: user.businessId })
      .sort({ createdAt: -1 })
      .lean();
  }

  return NextResponse.json({ user, business, subscription });
}
