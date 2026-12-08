import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireShopAuth, isShopOwnerRole } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  if (!isShopOwnerRole(ctx.session.role)) {
    return NextResponse.json(
      { error: "Only Shop Owners can delete staff members" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  if (id === ctx.session.userId) {
    return NextResponse.json(
      { error: "You cannot delete your own account" },
      { status: 400 }
    );
  }

  await connectDB();
  const deleted = await User.findOneAndDelete({
    _id: id,
    businessId: ctx.businessId,
  });

  if (!deleted) {
    return NextResponse.json(
      { error: "Staff member not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Staff member permanently deleted",
    deletedId: id,
  });
}
