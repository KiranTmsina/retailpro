import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICategory extends Document {
  businessId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
}

const CategorySchema = new Schema<ICategory>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

CategorySchema.index({ businessId: 1, name: 1 }, { unique: true });

export const Category: Model<ICategory> =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);
