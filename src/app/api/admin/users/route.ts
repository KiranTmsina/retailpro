import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { Business } from "@/models/Business";
import { User } from "@/models/User";

function slugifyPart(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

export async function GET() {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  await connectDB();
  const [businesses, users] = await Promise.all([
    Business.find().sort({ createdAt: -1 }).lean(),
    User.find({ role: { $ne: "SUPER_ADMIN" } })
      .select("-passwordHash")
      .sort({ createdAt: 1 })
      .lean(),
  ]);

  const grouped = businesses.map((biz) => {
    const bizIdStr = biz._id.toString();

    const bizUsers = users
      .filter((u) => u.businessId?.toString() === bizIdStr)
      .map((u) => {
        const isCashier = u.role === "CASHIER" || u.role === "Cashier";
        const verified = isCashier ? true : Boolean(u.isVerified);
        const computedStatus = !verified
          ? "Pending"
          : u.isActive
          ? "Active"
          : "Suspended";
        return {
          _id: u._id,
          name: u.name,
          email: u.email || "",
          username: u.username || "",
          role: isCashier ? "CASHIER" : "SHOP_OWNER",
          isVerified: verified,
          status: computedStatus,
          isActive: Boolean(u.isActive),
        };
      });

    const ownerUser = bizUsers.find((u) => u.role === "SHOP_OWNER");

    let displayStatus: string = biz.status;
    if (bizUsers.length === 0) {
      displayStatus = biz.status === "CANCELLED" ? "CANCELLED" : "EMPTY";
    } else if (!ownerUser) {
      displayStatus = "CANCELLED";
    } else if (!ownerUser.isActive) {
      displayStatus = "INACTIVE";
    } else if (!ownerUser.isVerified) {
      displayStatus = "PENDING";
    }

    return {
      _id: biz._id,
      name: biz.customName || biz.businessName,
      businessName: biz.businessName,
      ownerName: biz.ownerName,
      email: biz.email,
      status: displayStatus,
      totalUsers: bizUsers.length,
      users: bizUsers,
    };
  });

  return NextResponse.json({ businesses: grouped });
}

export async function POST(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const { businessId, name, email, password, role } = await req.json();
  if (!businessId || !name?.trim() || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Store, name, and password (min 6 chars) are required" },
      { status: 400 }
    );
  }

  if (!["SHOP_OWNER", "CASHIER"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  await connectDB();
  const business = await Business.findById(businessId).lean();
  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  const normalizedEmail = email?.trim() ? email.toLowerCase().trim() : undefined;
  if (role === "SHOP_OWNER" && !normalizedEmail) {
    return NextResponse.json(
      { error: "Email is required for Shop Owner accounts" },
      { status: 400 }
    );
  }

  if (normalizedEmail && (await User.findOne({ email: normalizedEmail }))) {
    return NextResponse.json(
      { error: "A user with this email already exists" },
      { status: 409 }
    );
  }

  const firstWord = slugifyPart(name.trim().split(/\s+/)[0] || "user");
  const bizSlug = slugifyPart(
    business.customName || business.businessName || "store"
  );
  const baseUsername = `${firstWord || "user"}.${bizSlug || "store"}`;
  let username = baseUsername;
  let counter = 2;
  while (await User.findOne({ username })) {
    username = `${baseUsername}${counter}`;
    counter++;
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    username,
    email: normalizedEmail,
    passwordHash,
    role,
    businessId: business._id,
    isVerified: true,
    status: "Active",
    requirePasswordChange: false,
    isActive: true,
  });

  return NextResponse.json(
    {
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    },
    { status: 201 }
  );
}

export async function DELETE(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const id = req.nextUrl.searchParams.get("id");
  const businessId = req.nextUrl.searchParams.get("businessId");

  await connectDB();

  if (businessId) {
    const biz = await Business.findById(businessId).lean();
    if (!biz) {
      return NextResponse.json(
        { error: "Business not found" },
        { status: 404 }
      );
    }
    const remainingUsers = await User.countDocuments({
      businessId,
      role: { $ne: "SUPER_ADMIN" },
    });
    if (remainingUsers > 0) {
      return NextResponse.json(
        {
          error:
            "Remove all users from this store before deleting the store record.",
        },
        { status: 409 }
      );
    }
    await Business.findByIdAndDelete(businessId);
    return NextResponse.json({ message: "Empty store deleted" });
  }

  if (!id) {
    return NextResponse.json({ error: "User ID required" }, { status: 400 });
  }

  const target = await User.findById(id).lean();
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (target.role === "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Cannot delete Super Admin account" },
      { status: 403 }
    );
  }

  await User.findByIdAndDelete(id);

  if (
    target.businessId &&
    (target.role === "SHOP_OWNER" || target.role === "Owner")
  ) {
    await Business.findByIdAndUpdate(target.businessId, {
      status: "CANCELLED",
    });
  }

  return NextResponse.json({ message: "User deleted" });
}
