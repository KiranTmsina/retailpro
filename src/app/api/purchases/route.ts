import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Purchase } from "@/models/Purchase";
import { Product } from "@/models/Product";
import { Supplier } from "@/models/Supplier";
import { StockMovement } from "@/models/StockMovement";

export async function GET() {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  await connectDB();
  const purchases = await Purchase.find({ businessId: ctx.businessId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return NextResponse.json({ purchases });
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const { supplierId, notes } = body;

    const rawItems: Array<{
      productId: string;
      quantity: number;
      costPrice: number;
    }> = Array.isArray(body.items)
      ? body.items
      : body.productId
      ? [
          {
            productId: body.productId,
            quantity: Number(body.quantity),
            costPrice: Number(body.costPrice ?? body.unitCost ?? 0),
          },
        ]
      : [];

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one product to the purchase order." },
        { status: 400 }
      );
    }

    await connectDB();

    let supplierName = "Direct Supplier";
    if (supplierId) {
      const sup = await Supplier.findOne({
        _id: supplierId,
        businessId: ctx.businessId,
      }).lean();
      if (sup) supplierName = `${sup.name} (${sup.company})`;
    }

    const purchaseItems = [];
    let totalAmount = 0;

    for (const item of rawItems) {
      const qty = Number(item.quantity);
      if (!item.productId || isNaN(qty) || qty <= 0) {
        return NextResponse.json(
          { error: "Invalid product or quantity in order" },
          { status: 400 }
        );
      }

      const product = await Product.findOne({
        _id: item.productId,
        businessId: ctx.businessId,
      });
      if (!product) {
        return NextResponse.json(
          { error: "One or more products not found" },
          { status: 404 }
        );
      }

      const costPrice =
        Number(item.costPrice) >= 0
          ? Number(item.costPrice)
          : product.purchasePrice;
      const lineTotal = Number((qty * costPrice).toFixed(2));
      totalAmount += lineTotal;

      purchaseItems.push({
        productId: product._id,
        name: product.name,
        quantity: qty,
        costPrice,
        total: lineTotal,
      });
    }

    const refNumber = `PO-${Date.now().toString().slice(-6)}`;

    const purchase = await Purchase.create({
      businessId: ctx.businessId,
      supplierId: supplierId || undefined,
      supplierName,
      refNumber,
      items: purchaseItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      notes: notes || "",
      createdBy: ctx.session.userId,
    });

    for (const item of purchaseItems) {
      const product = await Product.findById(item.productId);
      if (product) {
        const prev = product.quantity;
        product.quantity = prev + item.quantity;
        product.purchasePrice = item.costPrice;
        await product.save();

        await StockMovement.create({
          businessId: ctx.businessId,
          productId: product._id,
          productName: product.name,
          type: "PURCHASE",
          quantityChange: item.quantity,
          previousStock: prev,
          newStock: product.quantity,
          reason: `Purchase ${refNumber}`,
          createdBy: ctx.session.userId,
        });
      }
    }

    return NextResponse.json({ purchase }, { status: 201 });
  } catch (err) {
    console.error("Purchase order error:", err);
    return NextResponse.json(
      { error: "Failed to record purchase order" },
      { status: 500 }
    );
  }
}
