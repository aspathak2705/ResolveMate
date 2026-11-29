import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-venice focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-brand-venice text-white hover:bg-brand-venice-dark shadow-sm",
        secondary:
          "bg-brand-rock text-brand-deep hover:bg-brand-rock-dark hover:text-white shadow-sm font-semibold",
        outline:
          "border border-brand-venice/30 bg-white/80 text-brand-venice hover:bg-brand-cream/60 hover:border-brand-venice",
        ghost:
          "text-brand-deep hover:bg-brand-cream/80 hover:text-brand-venice",
        cream:
          "bg-brand-cream-surface text-brand-deep border border-brand-cream-border hover:bg-brand-cream-dark",
        destructive:
          "bg-red-700 text-white hover:bg-red-800 shadow-sm",
        link:
          "text-brand-venice underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-6 text-base font-semibold",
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
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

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
