import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-brand-venice focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border border-brand-venice/20 bg-brand-venice text-white shadow-xs",
        secondary:
          "border border-brand-rock/40 bg-brand-rock/25 text-brand-deep font-semibold",
        outline:
          "border border-brand-venice/30 text-brand-venice bg-white/70",
        cream:
          "border border-brand-cream-border bg-brand-cream-surface text-brand-deep",
        success:
          "border border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold",
        warning:
          "border border-amber-300 bg-amber-50 text-amber-950 font-semibold",
        destructive:
          "border border-rose-300 bg-rose-50 text-rose-950 font-semibold",
        role:
          "border border-brand-venice/40 bg-brand-venice-dark text-white uppercase text-[10px] tracking-wider font-bold",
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
