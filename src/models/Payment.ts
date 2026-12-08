import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPayment extends Document {
  businessId: mongoose.Types.ObjectId;
  subscriptionId: mongoose.Types.ObjectId;
  transactionUuid: string;
  esewaRefId?: string;
  planCode: "BASIC" | "STANDARD" | "PREMIUM";
  billingCycle: "MONTHLY" | "YEARLY";
  amount: number;
  status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
  refundedAt?: Date;
  rawResponse?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },
    transactionUuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    esewaRefId: { type: String },
    planCode: {
      type: String,
      enum: ["BASIC", "STANDARD", "PREMIUM"],
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ["MONTHLY", "YEARLY"],
      required: true,
    },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["PENDING", "COMPLETED", "FAILED", "REFUNDED"],
      default: "PENDING",
    },
    refundedAt: { type: Date },
    rawResponse: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);
