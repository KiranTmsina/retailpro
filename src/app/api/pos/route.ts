import { NextRequest, NextResponse } from "next/server";
import { requireShopAuth } from "@/lib/tenant";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Sale } from "@/models/Sale";
import { Customer } from "@/models/Customer";
import { StockMovement } from "@/models/StockMovement";

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireShopAuth();
  if (error) return error;

  try {
    const {
      items,
      customerId,
      discount = 0,
      usePoints = false,
      paymentMethod = "CASH",
    } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Cart cannot be empty" },
        { status: 400 }
      );
    }

    await connectDB();

    let subtotal = 0;
    let totalTax = 0;
    let totalCost = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findOne({
        _id: item.productId,
        businessId: ctx.businessId,
        isActive: true,
      });

      if (!product) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      const qty = Number(item.quantity);
      if (qty <= 0 || product.quantity < qty) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name}. Available: ${product.quantity}`,
          },
          { status: 400 }
        );
      }

      const lineSubtotal = product.sellingPrice * qty;
      const itemTaxPercent = Number(product.taxPercent) || 0;
      const itemTaxAmount = Number(
        ((lineSubtotal * itemTaxPercent) / 100).toFixed(2)
      );
      const lineTotal = Number((lineSubtotal + itemTaxAmount).toFixed(2));
      const lineCost = product.purchasePrice * qty;

      subtotal += lineSubtotal;
      totalTax += itemTaxAmount;
      totalCost += lineCost;

      saleItems.push({
        productId: product._id,
        productName: product.name,
        sku: product.sku,
        quantity: qty,
        unitPrice: product.sellingPrice,
        purchasePrice: product.purchasePrice,
        taxPercent: itemTaxPercent,
        taxAmount: itemTaxAmount,
        total: lineTotal,
      });
    }

    const discountAmt = Math.max(0, Number(discount) || 0);
    const beforePoints = Math.max(0, subtotal + totalTax - discountAmt);

    let customerName = "Walk-in Customer";
    let pointsRedeemed = 0;
    let pointsEarned = 0;

    const customer = customerId
      ? await Customer.findOne({
          _id: customerId,
          businessId: ctx.businessId,
        })
      : null;

    if (customer) {
      customerName = customer.name;
      if (usePoints && (customer.loyaltyPoints || 0) > 0) {
        pointsRedeemed = Math.min(
          customer.loyaltyPoints,
          Math.floor(beforePoints)
        );
      }
    }

    const totalAmount = Number(
      Math.max(0, beforePoints - pointsRedeemed).toFixed(2)
    );

    if (customer) {
      pointsEarned = Math.floor(totalAmount / 100);
      customer.loyaltyPoints =
        Math.max(0, (customer.loyaltyPoints || 0) - pointsRedeemed) +
        pointsEarned;
      customer.totalPurchases += 1;
      customer.totalSpent += totalAmount;
      await customer.save();
    }

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;

    const sale = await Sale.create({
      businessId: ctx.businessId,
      invoiceNumber,
      customerId: customer ? customer._id : undefined,
      customerName,
      items: saleItems,
      subtotal: Number(subtotal.toFixed(2)),
      discount: discountAmt,
      tax: Number(totalTax.toFixed(2)),
      pointsRedeemed,
      pointsEarned,
      totalAmount,
      totalCost,
      paymentMethod,
      status: "COMPLETED",
      createdBy: ctx.session.userId,
    });

    for (const sItem of saleItems) {
      const updatedProd = await Product.findOneAndUpdate(
        {
          _id: sItem.productId,
          businessId: ctx.businessId,
          quantity: { $gte: sItem.quantity },
        },
        { $inc: { quantity: -sItem.quantity } },
        { new: true }
      );

      if (updatedProd) {
        await StockMovement.create({
          businessId: ctx.businessId,
          productId: updatedProd._id,
          productName: updatedProd.name,
          type: "SALE",
          quantityChange: -sItem.quantity,
          previousStock: updatedProd.quantity + sItem.quantity,
          newStock: updatedProd.quantity,
          reason: `POS Sale ${invoiceNumber}`,
          createdBy: ctx.session.userId,
        });
      }
    }

    return NextResponse.json({ sale }, { status: 201 });
  } catch (err) {
    console.error("POS checkout error:", err);
    return NextResponse.json(
      { error: "Failed to complete sale" },
      { status: 500 }
    );
  }
}
