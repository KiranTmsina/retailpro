import { NextRequest, NextResponse } from "next/server";
import { requirePlanFeature, requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Customer } from "@/models/Customer";
import { Sale } from "@/models/Sale";

export async function GET(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "CUSTOMERS",
    "Customer management"
  );
  if (!gate.allowed) return gate.error;

  await connectDB();

  const id = req.nextUrl.searchParams.get("id");
  if (id) {
    const [customer, sales] = await Promise.all([
      Customer.findOne({ _id: id, businessId: ctx.businessId }).lean(),
      Sale.find({ businessId: ctx.businessId, customerId: id })
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
    ]);
    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ customer, sales });
  }

  const customers = await Customer.find({ businessId: ctx.businessId })
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ customers });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "CUSTOMERS",
    "Customer management"
  );
  if (!gate.allowed) return gate.error;

  const body = await req.json();
  if (!body.name || !body.phone) {
    return NextResponse.json(
      { error: "Name and phone are required" },
      { status: 400 }
    );
  }

  await connectDB();
  const customer = await Customer.create({
    businessId: ctx.businessId,
    name: body.name,
    phone: body.phone,
    email: body.email || "",
    address: body.address || "",
    loyaltyPoints: Number(body.loyaltyPoints) || 0,
  });
  return NextResponse.json({ customer }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "CUSTOMERS",
    "Customer management"
  );
  if (!gate.allowed) return gate.error;

  const body = await req.json();
  await connectDB();
  const customer = await Customer.findOneAndUpdate(
    { _id: body._id, businessId: ctx.businessId },
    {
      name: body.name,
      phone: body.phone,
      email: body.email,
      address: body.address,
    },
    { new: true }
  );
  return NextResponse.json({ customer });
}

export async function DELETE(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "CUSTOMERS",
    "Customer management"
  );
  if (!gate.allowed) return gate.error;

  const id = req.nextUrl.searchParams.get("id");
  await connectDB();
  await Customer.findOneAndDelete({ _id: id, businessId: ctx.businessId });
  return NextResponse.json({ message: "Deleted" });
}
