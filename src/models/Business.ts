import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBusiness extends Document {
  businessName: string;
  customName?: string;
  logoUrl?: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  businessType: string;
  panVatNumber?: string;
  status: "ACTIVE" | "SUSPENDED" | "CANCELLED" | "INACTIVE" | "EMPTY";
  ownerId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusiness>(
  {
    businessName: { type: String, required: true, trim: true },
    customName: { type: String, trim: true, default: "" },
    logoUrl: { type: String, trim: true, default: "" },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    businessType: { type: String, required: true, trim: true },
    panVatNumber: { type: String, trim: true },
    status: {
      type: String,
      enum: ["ACTIVE", "SUSPENDED", "CANCELLED", "INACTIVE", "EMPTY"],
      default: "ACTIVE",
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const Business: Model<IBusiness> =
  mongoose.models.Business ||
  mongoose.model<IBusiness>("Business", BusinessSchema);
