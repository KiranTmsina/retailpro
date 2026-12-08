import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Sale } from "@/models/Sale";
import { Product } from "@/models/Product";
import { Customer } from "@/models/Customer";
import { StockMovement } from "@/models/StockMovement";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  const { id } = await context.params;
  let reason = "";
  try {
    const body = await req.json();
    reason = body?.reason || "";
  } catch {
    reason = "";
  }

  await connectDB();
  const sale = await Sale.findOne({ _id: id, businessId: ctx.businessId });
  if (!sale) {
    return NextResponse.json({ error: "Sale not found" }, { status: 404 });
  }

  if (sale.status === "REFUNDED") {
    return NextResponse.json(
      { error: "This sale has already been refunded" },
      { status: 400 }
    );
  }

  sale.status = "REFUNDED";
  sale.refundedAt = new Date();
  sale.refundReason = reason || "Customer refund";
  await sale.save();

  // Restore inventory stock
  for (const item of sale.items) {
    const product = await Product.findOne({
      _id: item.productId,
      businessId: ctx.businessId,
    });
    if (product) {
      const prev = product.quantity;
      product.quantity = prev + item.quantity;
      await product.save();

      await StockMovement.create({
        businessId: ctx.businessId,
        productId: product._id,
        productName: product.name,
        type: "STOCK_IN",
        quantityChange: item.quantity,
        previousStock: prev,
        newStock: product.quantity,
        reason: `Refund ${sale.invoiceNumber}`,
        createdBy: ctx.session.userId,
      });
    }
  }

  // Reverse customer totals & loyalty points
  if (sale.customerId) {
    const customer = await Customer.findOne({
      _id: sale.customerId,
      businessId: ctx.businessId,
    });
    if (customer) {
      customer.totalPurchases = Math.max(0, customer.totalPurchases - 1);
      customer.totalSpent = Math.max(0, customer.totalSpent - sale.totalAmount);
      customer.loyaltyPoints = Math.max(
        0,
        (customer.loyaltyPoints || 0) -
          (sale.pointsEarned || 0) +
          (sale.pointsRedeemed || 0)
      );
      await customer.save();
    }
  }

  return NextResponse.json({ sale });
}
