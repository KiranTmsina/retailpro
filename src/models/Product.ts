import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProduct extends Document {
  businessId: mongoose.Types.ObjectId;
  name: string;
  sku: string;
  barcode?: string;
  categoryId?: mongoose.Types.ObjectId;
  categoryName?: string;
  description?: string;
  purchasePrice: number;
  sellingPrice: number;
  taxPercent: number;
  unit?: string;
  quantity: number;
  minStock: number;
  imageUrl?: string;
  isActive: boolean;
}

const ProductSchema = new Schema<IProduct>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    barcode: { type: String, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    categoryName: { type: String, trim: true },
    description: { type: String, trim: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    taxPercent: { type: Number, default: 0, min: 0 },
    unit: { type: String, trim: true, default: "" },
    quantity: { type: Number, required: true, default: 0, min: 0 },
    minStock: { type: Number, required: true, default: 5, min: 0 },
    imageUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ businessId: 1, sku: 1 }, { unique: true });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
