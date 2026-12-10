import { NextRequest, NextResponse } from "next/server";
import { requirePlanFeature, requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Supplier } from "@/models/Supplier";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "SUPPLIERS",
    "Supplier management"
  );
  if (!gate.allowed) return gate.error;

  await connectDB();
  const suppliers = await Supplier.find({ businessId: ctx.businessId })
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "SUPPLIERS",
    "Supplier management"
  );
  if (!gate.allowed) return gate.error;

  const body = await req.json();
  if (!body.name || !body.company || !body.phone) {
    return NextResponse.json(
      { error: "Name, company, and phone are required" },
      { status: 400 }
    );
  }

  await connectDB();
  const supplier = await Supplier.create({
    businessId: ctx.businessId,
    name: body.name,
    company: body.company,
    phone: body.phone,
    email: body.email || "",
    address: body.address || "",
  });
  return NextResponse.json({ supplier }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "SUPPLIERS",
    "Supplier management"
  );
  if (!gate.allowed) return gate.error;

  const body = await req.json();
  await connectDB();
  const supplier = await Supplier.findOneAndUpdate(
    { _id: body._id, businessId: ctx.businessId },
    {
      name: body.name,
      company: body.company,
      phone: body.phone,
      email: body.email,
      address: body.address,
    },
    { new: true }
  );
  return NextResponse.json({ supplier });
}

export async function DELETE(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "SUPPLIERS",
    "Supplier management"
  );
  if (!gate.allowed) return gate.error;

  const id = req.nextUrl.searchParams.get("id");
  await connectDB();
  await Supplier.findOneAndDelete({ _id: id, businessId: ctx.businessId });
  return NextResponse.json({ message: "Deleted" });
}
