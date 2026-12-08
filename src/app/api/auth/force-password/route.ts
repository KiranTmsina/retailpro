import { NextRequest, NextResponse } from "next/server";
import { getSession, hashPassword, setSessionCookie } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { newPassword } = await req.json();
  if (!newPassword || newPassword.length < 6) {
    return NextResponse.json(
      { error: "New password must be at least 6 characters." },
      { status: 400 }
    );
  }

  await connectDB();
  const user = await User.findById(session.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  user.passwordHash = await hashPassword(newPassword);
  user.requirePasswordChange = false;
  await user.save();

  await setSessionCookie({
    userId: user._id.toString(),
    email: user.email,
    username: user.username,
    name: user.name,
    role: user.role,
    businessId: user.businessId?.toString(),
    requirePasswordChange: false,
  });

  return NextResponse.json({
    message: "Password updated successfully.",
    role: user.role,
  });
}
