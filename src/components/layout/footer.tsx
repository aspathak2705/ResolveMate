import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ShieldCheck, Lock, Headphones, FileText } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-brand-venice/15 bg-brand-cream/80 py-12 text-brand-deep">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo showTagline />
            <p className="text-sm text-brand-deep/75 max-w-md leading-relaxed mt-2">
              ResolveMate is an autonomous resolution teammate coordinating cross-departmental investigations,
              enforcing policy-compliant resolutions, verifying business outcomes, and keeping customers informed.
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs text-brand-deep/60">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Enterprise Grade
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Lock className="h-3.5 w-3.5 text-primary" /> End-to-End Governance
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand-deep mb-3">
              Customer Services
            </h4>
            <ul className="space-y-2 text-xs font-medium text-brand-deep/80">
              <li>
                <Link href="/intake" className="hover:text-brand-venice transition-colors flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5 text-muted-foreground" />
                  File Complaint
                </Link>
              </li>
              <li>
                <Link href="/portal" className="hover:text-brand-venice transition-colors flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  Track Status
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-brand-venice transition-colors">
                  Customer Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand-venice transition-colors">
                  Account Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand-deep mb-3">
              Enterprise Workspaces
            </h4>
            <ul className="space-y-2 text-xs font-medium text-brand-deep/80">
              <li>
                <Link href="/investigations" className="hover:text-brand-venice transition-colors">
                  Resolution Operations Deck
                </Link>
              </li>
              <li>
                <Link href="/directory" className="hover:text-brand-venice transition-colors">
                  Specialist Directory
                </Link>
              </li>
              <li>
                <Link href="/policies" className="hover:text-brand-venice transition-colors">
                  Operating Policies & SLAs
                </Link>
              </li>
              <li>
                <Link href="/intelligence" className="hover:text-brand-venice transition-colors">
                  Governance & Compliance
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-cream-border pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-deep/60 gap-4">
          <p>© {new Date().getFullYear()} ResolveMate Technologies Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="font-editorial-serif italic text-brand-venice">
              Autonomous resolution with enterprise discipline.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
