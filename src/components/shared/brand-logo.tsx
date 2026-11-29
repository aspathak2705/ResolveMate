import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  variant?: "light" | "dark" | "default";
  showTagline?: boolean;
}

export function BrandLogo({ className, variant = "default", showTagline = false }: BrandLogoProps) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 group", className)}>
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-brand-venice text-white shadow-card group-hover:bg-brand-venice-hover transition-colors">
        <ShieldCheck className="h-6 w-6 text-brand-cream" />
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand-rock text-brand-deep">
          <Sparkles className="h-2 w-2" />
        </span>
      </div>
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-brand-deep">
            Resolve<span className="text-brand-venice">Mate</span>
          </span>
          <span className="rounded bg-brand-rock/30 px-1.5 py-0.2 text-[10px] font-bold text-brand-venice uppercase tracking-wider">
            AI Teammate
          </span>
        </div>
        {showTagline && (
          <span className="font-editorial-serif text-xs text-brand-deep/70 -mt-1 italic">
            Enterprise Autonomous Resolution
          </span>
        )}
      </div>
    </Link>
  );
}
