import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubscription extends Document {
  businessId: mongoose.Types.ObjectId;
  planCode: "BASIC" | "STANDARD" | "PREMIUM";
  billingCycle: "MONTHLY" | "YEARLY";
  status: "PENDING" | "ACTIVE" | "EXPIRED" | "CANCELLED" | "FAILED";
  startDate?: Date;
  endDate?: Date;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    planCode: {
      type: String,
      enum: ["BASIC", "STANDARD", "PREMIUM"],
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ["MONTHLY", "YEARLY"],
      default: "MONTHLY",
    },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "EXPIRED", "CANCELLED", "FAILED"],
      default: "PENDING",
    },
    startDate: { type: Date },
    endDate: { type: Date },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Subscription: Model<ISubscription> =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
