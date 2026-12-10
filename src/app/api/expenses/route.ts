import { NextRequest, NextResponse } from "next/server";
import { requirePlanFeature, requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Expense } from "@/models/Expense";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "EXPENSES",
    "Expense management"
  );
  if (!gate.allowed) return gate.error;

  await connectDB();
  const expenses = await Expense.find({ businessId: ctx.businessId })
    .sort({ date: -1 })
    .lean();
  return NextResponse.json({ expenses });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "EXPENSES",
    "Expense management"
  );
  if (!gate.allowed) return gate.error;

  const body = await req.json();
  if (!body.title || !body.amount) {
    return NextResponse.json(
      { error: "Title and amount are required" },
      { status: 400 }
    );
  }

  await connectDB();
  const expense = await Expense.create({
    businessId: ctx.businessId,
    title: body.title,
    category: body.category || "Operations",
    amount: Number(body.amount),
    date: body.date ? new Date(body.date) : new Date(),
    notes: body.notes || "",
    createdBy: ctx.session.userId,
  });

  return NextResponse.json({ expense }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const gate = await requirePlanFeature(
    ctx.businessId,
    "EXPENSES",
    "Expense management"
  );
  if (!gate.allowed) return gate.error;

  const id = req.nextUrl.searchParams.get("id");
  await connectDB();
  await Expense.findOneAndDelete({ _id: id, businessId: ctx.businessId });
  return NextResponse.json({ message: "Deleted" });
}
