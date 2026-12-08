import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  const [categories, activeProducts] = await Promise.all([
    Category.find({ businessId: ctx.businessId }).sort({ name: 1 }).lean(),
    Product.find({ businessId: ctx.businessId, isActive: true })
      .select("categoryId categoryName")
      .lean(),
  ]);

  const enriched = categories.map((cat) => {
    const catIdStr = String(cat._id);
    const productCount = activeProducts.filter(
      (p) =>
        (p.categoryId && String(p.categoryId) === catIdStr) ||
        p.categoryName === cat.name
    ).length;
    return { ...cat, productCount };
  });

  return NextResponse.json({ categories: enriched });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const { name, description } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json(
      { error: "Category name is required" },
      { status: 400 }
    );
  }

  await connectDB();
  try {
    const category = await Category.create({
      businessId: ctx.businessId,
      name: name.trim(),
      description: description?.trim() || "",
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Category already exists" },
      { status: 409 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Valid category ID required" }, { status: 400 });
  }

  await connectDB();
  const category = await Category.findOne({
    _id: id,
    businessId: ctx.businessId,
  }).lean();

  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const activeProductCount = await Product.countDocuments({
    businessId: ctx.businessId,
    isActive: true,
    $or: [{ categoryId: category._id }, { categoryName: category.name }],
  });

  if (activeProductCount > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete category "${category.name}" with ${activeProductCount} active product${activeProductCount === 1 ? "" : "s"}. Reassign or remove those products first.`,
        activeProductCount,
      },
      { status: 409 }
    );
  }

  await Category.findOneAndDelete({ _id: id, businessId: ctx.businessId });
  return NextResponse.json({ message: "Category deleted permanently" });
}
