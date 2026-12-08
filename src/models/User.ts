import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole =
  | "SUPER_ADMIN"
  | "SHOP_OWNER"
  | "CASHIER"
  | "Owner"
  | "Cashier";

export interface IUser extends Document {
  name: string;
  username?: string;
  email?: string;
  passwordHash: string;
  role: UserRole;
  businessId?: mongoose.Types.ObjectId;
  isVerified: boolean;
  status: "Pending" | "Active" | "Suspended";
  requirePasswordChange: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "SHOP_OWNER", "CASHIER", "Owner", "Cashier"],
      default: "SHOP_OWNER",
    },
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      index: true,
    },
    isVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["Pending", "Active", "Suspended"],
      default: "Pending",
    },
    requirePasswordChange: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
