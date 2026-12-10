import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireShopAuth, checkProductLimit } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";

async function resolveProductCategory(
  businessId: string,
  rawCategoryId?: unknown,
  rawCategoryName?: unknown
) {
  if (
    typeof rawCategoryId === "string" &&
    mongoose.Types.ObjectId.isValid(rawCategoryId)
  ) {
    const byId = await Category.findOne({
      _id: rawCategoryId,
      businessId,
    }).lean();
    if (byId) {
      return { categoryId: byId._id, categoryName: byId.name };
    }
  }

  const trimmedName =
    typeof rawCategoryName === "string" ? rawCategoryName.trim() : "";
  if (trimmedName) {
    const byName = await Category.findOne({
      businessId,
      name: trimmedName,
    }).lean();
    if (byName) {
      return { categoryId: byName._id, categoryName: byName.name };
    }
    return { categoryId: undefined, categoryName: trimmedName };
  }

  return { categoryId: undefined, categoryName: "General" };
}

export async function GET(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const search = req.nextUrl.searchParams.get("search") || "";
  const category = req.nextUrl.searchParams.get("category") || "";

  await connectDB();

  const query: Record<string, unknown> = {
    businessId: new mongoose.Types.ObjectId(ctx.businessId),
    isActive: true,
  };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
      { barcode: { $regex: search, $options: "i" } },
    ];
  }
  if (category) {
    query.categoryName = category;
  }

  const [products, limitCheck] = await Promise.all([
    Product.find(query).sort({ createdAt: -1 }).lean(),
    checkProductLimit(ctx.businessId),
  ]);
  return NextResponse.json({
    products,
    limitInfo: {
      allowed: limitCheck.allowed,
      currentCount: limitCheck.currentCount ?? products.length,
      maxProducts: limitCheck.maxProducts ?? -1,
      planCode: limitCheck.planCode ?? null,
      planName: limitCheck.planName ?? null,
      message: limitCheck.message ?? null,
    },
  });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const limitCheck = await checkProductLimit(ctx.businessId);
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: limitCheck.message },
      { status: 403 }
    );
  }

  const body = await req.json();
  if (!body.name || !body.sku) {
    return NextResponse.json(
      { error: "Product name and SKU are required" },
      { status: 400 }
    );
  }

  await connectDB();

  // Drop legacy branch compound index if it exists
  try {
    const indexes = await Product.collection.indexes();
    if (indexes.some((idx) => idx.name === "businessId_1_branchId_1_sku_1")) {
      await Product.collection.dropIndex("businessId_1_branchId_1_sku_1");
    }
  } catch {
    // Ignore if already dropped
  }

  try {
    const resolvedCategory = await resolveProductCategory(
      ctx.businessId,
      body.categoryId,
      body.categoryName
    );
    const product = await Product.create({
      businessId: ctx.businessId,
      name: body.name,
      sku: body.sku,
      barcode: body.barcode || "",
      categoryId: resolvedCategory.categoryId,
      categoryName: resolvedCategory.categoryName,
      description: body.description || "",
      purchasePrice: Number(body.purchasePrice) || 0,
      sellingPrice: Number(body.sellingPrice) || 0,
      taxPercent: Number(body.taxPercent) || 0,
      unit: body.unit || "",
      quantity: Number(body.quantity) || 0,
      minStock: Number(body.minStock) || 5,
      imageUrl: body.imageUrl || "",
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "SKU already exists for your business" },
      { status: 409 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const body = await req.json();
  if (!body._id) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  await connectDB();
  const resolvedCategory = await resolveProductCategory(
    ctx.businessId,
    body.categoryId,
    body.categoryName
  );
  const updated = await Product.findOneAndUpdate(
    { _id: body._id, businessId: ctx.businessId },
    {
      name: body.name,
      sku: body.sku,
      barcode: body.barcode,
      categoryId: resolvedCategory.categoryId ?? null,
      categoryName: resolvedCategory.categoryName,
      description: body.description,
      purchasePrice: Number(body.purchasePrice),
      sellingPrice: Number(body.sellingPrice),
      taxPercent: Number(body.taxPercent) || 0,
      unit: body.unit ?? "",
      quantity: Number(body.quantity),
      minStock: Number(body.minStock),
      imageUrl: body.imageUrl,
    },
    { new: true }
  );

  if (!updated) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product: updated });
}

export async function DELETE(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  await connectDB();
  await Product.findOneAndUpdate(
    { _id: id, businessId: ctx.businessId },
    { isActive: false }
  );

  return NextResponse.json({ message: "Product deleted" });
}
