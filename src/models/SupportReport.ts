import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISupportReport extends Document {
  businessId?: mongoose.Types.ObjectId;
  senderId?: mongoose.Types.ObjectId;
  senderName?: string;
  tenantName: string;
  subject: string;
  message: string;
  status: "OPEN" | "RESOLVED";
  createdAt: Date;
  updatedAt: Date;
}

const SupportReportSchema = new Schema<ISupportReport>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    senderName: { type: String, trim: true },
    tenantName: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["OPEN", "RESOLVED"],
      default: "OPEN",
    },
  },
  { timestamps: true }
);

export const SupportReport: Model<ISupportReport> =
  mongoose.models.SupportReport ||
  mongoose.model<ISupportReport>("SupportReport", SupportReportSchema);
