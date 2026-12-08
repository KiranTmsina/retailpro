import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { StockMovement } from "@/models/StockMovement";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  const [movements, lowStock] = await Promise.all([
    StockMovement.find({ businessId: ctx.businessId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    Product.find({
      businessId: ctx.businessId,
      isActive: true,
      $expr: { $lte: ["$quantity", "$minStock"] },
    })
      .sort({ quantity: 1 })
      .lean(),
  ]);

  return NextResponse.json({ movements, lowStock });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const { productId, type, quantity, reason } = await req.json();
  if (!productId || !["STOCK_IN", "STOCK_OUT", "ADJUSTMENT"].includes(type)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const qty = Number(quantity);
  if (isNaN(qty) || qty <= 0) {
    return NextResponse.json(
      { error: "Quantity must be greater than 0" },
      { status: 400 }
    );
  }

  await connectDB();
  const product = await Product.findOne({
    _id: productId,
    businessId: ctx.businessId,
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const previousStock = product.quantity;
  let newStock = previousStock;
  let quantityChange = qty;

  if (type === "STOCK_IN") {
    newStock = previousStock + qty;
  } else if (type === "STOCK_OUT") {
    if (previousStock < qty) {
      return NextResponse.json(
        { error: "Insufficient stock for stock out" },
        { status: 400 }
      );
    }
    newStock = previousStock - qty;
    quantityChange = -qty;
  } else if (type === "ADJUSTMENT") {
    newStock = qty;
    quantityChange = qty - previousStock;
  }

  product.quantity = newStock;
  await product.save();

  const movement = await StockMovement.create({
    businessId: ctx.businessId,
    productId: product._id,
    productName: product.name,
    type,
    quantityChange,
    previousStock,
    newStock,
    reason: reason || "",
    createdBy: ctx.session.userId,
  });

  return NextResponse.json({ product, movement }, { status: 201 });
}
