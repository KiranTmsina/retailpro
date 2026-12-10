import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B26] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#FF4B26] text-white hover:bg-[#E03E1C] shadow-xs",
        navy: "bg-[#1A1A1A] text-white hover:bg-[#2E2E2E] shadow-xs",
        destructive: "bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-xs",
        outline:
          "border border-[#E5E7EB] bg-white text-[#1A1A1A] hover:bg-gray-50",
        secondary: "bg-gray-100 text-[#1A1A1A] hover:bg-gray-200",
        ghost: "text-[#71717A] hover:bg-gray-100 hover:text-[#1A1A1A]",
        link: "text-[#FF4B26] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
