import { NextRequest, NextResponse } from "next/server";
import {
  checkUserLimit,
  isShopOwnerRole,
  requireShopAuth,
} from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { User } from "@/models/User";
import { Business } from "@/models/Business";

function slugifyPart(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isShopOwnerRole(ctx.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const staff = await User.find({ businessId: ctx.businessId })
    .select("-passwordHash")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ staff, currentUserId: ctx.session.userId });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isShopOwnerRole(ctx.session.role)) {
    return NextResponse.json(
      { error: "Only Shop Owners can add staff members" },
      { status: 403 }
    );
  }

  const userLimit = await checkUserLimit(ctx.businessId);
  if (!userLimit.allowed) {
    return NextResponse.json(
      { error: userLimit.message, upgradeRequired: true },
      { status: 403 }
    );
  }

  const { name, role, tempPassword, password } = await req.json();
  const rawPassword = tempPassword || password;
  if (!name?.trim() || !rawPassword || rawPassword.length < 6) {
    return NextResponse.json(
      { error: "Name and temporary password (min 6 chars) are required" },
      { status: 400 }
    );
  }

  const normalizedRole =
    role === "SHOP_OWNER" || role === "Owner" ? "SHOP_OWNER" : "CASHIER";

  await connectDB();
  const business = await Business.findById(ctx.businessId).lean();
  const firstWord = slugifyPart(name.trim().split(/\s+/)[0] || "staff");
  const bizSlug = slugifyPart(
    business?.customName || business?.businessName || "store"
  );
  const baseUsername = `${firstWord || "staff"}.${bizSlug || "store"}`;

  let username = baseUsername;
  let counter = 2;
  while (await User.findOne({ username })) {
    username = `${baseUsername}${counter}`;
    counter++;
  }

  const passwordHash = await hashPassword(rawPassword);
  const member = await User.create({
    name: name.trim(),
    username,
    passwordHash,
    role: normalizedRole,
    businessId: ctx.businessId,
    isVerified: true,
    status: "Active",
    requirePasswordChange: false,
    isActive: true,
  });

  return NextResponse.json(
    {
      member: {
        _id: member._id,
        name: member.name,
        username: member.username,
        role: member.role,
        isActive: member.isActive,
      },
    },
    { status: 201 }
  );
}

export async function PUT(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isShopOwnerRole(ctx.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, role, isActive, name, newPassword } = await req.json();
  if (!userId) {
    return NextResponse.json({ error: "User ID required" }, { status: 400 });
  }

  await connectDB();
  const update: Record<string, unknown> = {};
  if (name) update.name = name;
  if (role === "SHOP_OWNER" || role === "CASHIER") {
    update.role = role;
  }
  if (typeof isActive === "boolean") {
    update.isActive = isActive;
    update.status = isActive ? "Active" : "Suspended";
  }
  if (newPassword) {
    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }
    update.passwordHash = await hashPassword(String(newPassword));
    update.requirePasswordChange = false;
  }

  const updated = await User.findOneAndUpdate(
    { _id: userId, businessId: ctx.businessId },
    update,
    { new: true }
  )
    .select("-passwordHash")
    .lean();

  if (!updated) {
    return NextResponse.json({ error: "Staff not found" }, { status: 404 });
  }

  return NextResponse.json({ member: updated });
}
