import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISaleItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  purchasePrice: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
}

export interface ISale extends Document {
  businessId: mongoose.Types.ObjectId;
  invoiceNumber: string;
  customerId?: mongoose.Types.ObjectId;
  customerName?: string;
  items: ISaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  pointsRedeemed: number;
  pointsEarned: number;
  totalAmount: number;
  totalCost: number;
  paymentMethod: "CASH" | "ESEWA" | "CARD" | "BANK_TRANSFER";
  status: "COMPLETED" | "REFUNDED";
  refundedAt?: Date;
  refundReason?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const SaleItemSchema = new Schema<ISaleItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    purchasePrice: { type: Number, required: true, min: 0 },
    taxPercent: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const SaleSchema = new Schema<ISale>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    invoiceNumber: { type: String, required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer" },
    customerName: { type: String },
    items: [SaleItemSchema],
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    pointsRedeemed: { type: Number, default: 0 },
    pointsEarned: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    totalCost: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ["CASH", "ESEWA", "CARD", "BANK_TRANSFER"],
      default: "CASH",
    },
    status: {
      type: String,
      enum: ["COMPLETED", "REFUNDED"],
      default: "COMPLETED",
    },
    refundedAt: { type: Date },
    refundReason: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

SaleSchema.index({ businessId: 1, invoiceNumber: 1 }, { unique: true });

export const Sale: Model<ISale> =
  mongoose.models.Sale || mongoose.model<ISale>("Sale", SaleSchema);
