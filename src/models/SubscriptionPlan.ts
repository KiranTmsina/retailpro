import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubscriptionPlan extends Document {
  code: "BASIC" | "STANDARD" | "PREMIUM";
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxStores: number;
  maxUsers: number;
  maxProducts: number; // -1 for unlimited
  features: string[];
  isActive: boolean;
}

const SubscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    code: {
      type: String,
      enum: ["BASIC", "STANDARD", "PREMIUM"],
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    monthlyPrice: { type: Number, required: true },
    yearlyPrice: { type: Number, required: true },
    maxStores: { type: Number, required: true },
    maxUsers: { type: Number, required: true },
    maxProducts: { type: Number, required: true },
    features: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SubscriptionPlan: Model<ISubscriptionPlan> =
  mongoose.models.SubscriptionPlan ||
  mongoose.model<ISubscriptionPlan>("SubscriptionPlan", SubscriptionPlanSchema);
