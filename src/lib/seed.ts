import { connectDB } from "@/lib/db";
import { SubscriptionPlan } from "@/models/SubscriptionPlan";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth";

export async function ensureSeeded() {
  await connectDB();

  const planCount = await SubscriptionPlan.countDocuments();
  if (planCount === 0) {
    await SubscriptionPlan.insertMany([
      {
        code: "BASIC",
        name: "Basic Plan",
        monthlyPrice: 499,
        yearlyPrice: 4990,
        maxStores: 1,
        maxUsers: 1,
        maxProducts: 100,
        features: [
          "1 Store",
          "1 User",
          "Maximum 100 products",
          "Basic POS",
          "Basic inventory",
          "Basic sales reports",
        ],
        isActive: true,
      },
      {
        code: "STANDARD",
        name: "Standard Plan",
        monthlyPrice: 999,
        yearlyPrice: 9990,
        maxStores: 2,
        maxUsers: 5,
        maxProducts: 1000,
        features: [
          "2 Stores",
          "5 Users",
          "Maximum 1,000 products",
          "Advanced POS",
          "Supplier management",
          "Customer management",
          "Expense management",
          "Advanced reports",
        ],
        isActive: true,
      },
      {
        code: "PREMIUM",
        name: "Premium Plan",
        monthlyPrice: 1999,
        yearlyPrice: 19990,
        maxStores: 5,
        maxUsers: 15,
        maxProducts: -1,
        features: [
          "5 Stores",
          "15 Users",
          "Unlimited products",
          "All Standard features",
          "Advanced analytics",
          "Stock notifications",
          "Report exports",
          "Priority support",
        ],
        isActive: true,
      },
    ]);
  }

  const adminEmail = (
    process.env.SUPER_ADMIN_EMAIL || "admin@retailpro.com"
  ).toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const adminPass = process.env.SUPER_ADMIN_PASSWORD || "Admin@123456";
    const passwordHash = await hashPassword(adminPass);
    await User.create({
      name: "Super Admin",
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
      isVerified: true,
      status: "Active",
      isActive: true,
    });
  }
}
