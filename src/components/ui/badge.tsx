import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-orange-50 text-[#FF4B26] border border-orange-200",
        navy: "bg-[#1A1A1A] text-white",
        success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        danger: "bg-red-50 text-red-700 border border-red-200",
        warning: "bg-orange-50 text-orange-700 border border-orange-200",
        secondary: "bg-gray-100 text-gray-600 border border-gray-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
