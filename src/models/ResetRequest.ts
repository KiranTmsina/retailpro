import mongoose, { Schema, Document, Model } from "mongoose";

export interface IResetRequest extends Document {
  businessId: mongoose.Types.ObjectId;
  staffId: mongoose.Types.ObjectId;
  staffName: string;
  staffUsername: string;
  ownerId: mongoose.Types.ObjectId;
  status: "PENDING" | "APPROVED";
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ResetRequestSchema = new Schema<IResetRequest>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    staffId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    staffName: { type: String, required: true },
    staffUsername: { type: String, required: true },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED"],
      default: "PENDING",
    },
    approvedAt: { type: Date },
  },
  { timestamps: true }
);

export const ResetRequest: Model<IResetRequest> =
  mongoose.models.ResetRequest ||
  mongoose.model<IResetRequest>("ResetRequest", ResetRequestSchema);
