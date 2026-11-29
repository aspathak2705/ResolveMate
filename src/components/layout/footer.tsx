import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ShieldCheck, Sparkles, Database, Lock, Cpu } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-brand-venice/15 bg-brand-cream/80 py-12 text-brand-deep">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo showTagline />
            <p className="text-sm text-brand-deep/75 max-w-md leading-relaxed mt-2">
              ResolveMate is an AI Resolution Teammate that coordinates cross-departmental investigations,
              enforces policy-compliant resolutions, verifies business outcomes, and keeps customers informed.
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs text-brand-deep/60">
              <span className="flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-brand-venice" /> Neon PostgreSQL
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Lock className="h-3.5 w-3.5 text-brand-venice" /> Role-Based Security
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-brand-venice" /> Drizzle ORM
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand-deep mb-3">
              Company Intelligence
            </h4>
            <ul className="space-y-2 text-xs font-medium text-brand-deep/80">
              <li>
                <Link href="/directory" className="hover:text-brand-venice transition-colors">
                  Employee Directory (224 Records)
                </Link>
              </li>
              <li>
                <Link href="/intelligence" className="hover:text-brand-venice transition-colors">
                  7 Department Workflows
                </Link>
              </li>
              <li>
                <Link href="/policies" className="hover:text-brand-venice transition-colors">
                  SLA & Concession Policies
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand-venice transition-colors">
                  Authentication & Role Switcher
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand-deep mb-3">
              Phase 1 Deliverables
            </h4>
            <ul className="space-y-1.5 text-xs text-brand-deep/70">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Design System & Tokens</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>210+ Directory Records Seeded</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Normalized DB Schema (11 tables)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Server-Side Security Boundaries</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-cream-border pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-deep/60 gap-4">
          <p>© {new Date().getFullYear()} ResolveMate Platform. Phase 1 Implementation Complete.</p>
          <p className="font-editorial-serif italic text-brand-venice">
            Autonomous resolution built with enterprise discipline.
          </p>
        </div>
      </div>
    </footer>
  );
}
