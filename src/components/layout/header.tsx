"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/shared/brand-logo";
import { RoleSwitcher } from "@/components/shared/role-switcher";
import { UserRole } from "@/lib/permissions";
import {
  Users,
  Compass,
  FileText,
  Home,
  Menu,
  X,
  LogOut,
  Layers,
  ShieldAlert,
  Mic,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  initialRole?: UserRole;
}

export function Header({ initialRole = "administrator" }: HeaderProps) {
  const pathname = usePathname();
  const [role, setRole] = React.useState<UserRole>(initialRole);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navLinks = [
    { href: "/", label: "Overview", icon: Home },
    { href: "/intake", label: "File Complaint", icon: Mic, highlight: true },
    { href: "/portal", label: "Customer Portal", icon: Layers },
    { href: "/investigations", label: "Investigation Hub", icon: Compass, internalOnly: true },
    { href: "/directory", label: "Employee Directory", icon: Users, badge: "224" },
    { href: "/intelligence", label: "Company Intelligence", icon: Compass },
    { href: "/policies", label: "Policies & SLAs", icon: FileText, internalOnly: true },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-brand-venice/15 bg-brand-cream/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <BrandLogo />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            // Visual indicator if feature is internal only and user is currently viewing as customer
            const isRestrictedForCustomer = link.internalOnly && role === "customer";

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-brand-venice text-white shadow-xs"
                    : "text-brand-deep hover:bg-white/70 hover:text-brand-venice",
                  isRestrictedForCustomer && "opacity-60"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
                {link.badge && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[10px] font-bold",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-brand-rock/30 text-brand-venice"
                    )}
                  >
                    {link.badge}
                  </span>
                )}
                {isRestrictedForCustomer && (
                  <span title="Internal only">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions & Role Switcher */}
        <div className="hidden sm:flex items-center gap-3">
          <RoleSwitcher currentRole={role} onRoleChange={(r) => setRole(r)} />

          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-lg border border-brand-cream-border bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-deep hover:bg-white hover:text-brand-venice shadow-xs transition-colors"
          >
            <span>Demo Logins</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <RoleSwitcher currentRole={role} onRoleChange={(r) => setRole(r)} />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-brand-deep hover:bg-white/80 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-brand-venice/15 bg-white px-4 py-4 space-y-2 shadow-elevated">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-brand-venice text-white"
                    : "text-brand-deep hover:bg-brand-cream/60"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="rounded-full bg-brand-rock/30 px-2 py-0.5 text-xs font-bold text-brand-venice">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-brand-cream-border flex justify-between items-center">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-semibold text-brand-venice hover:underline"
            >
              Demo Logins & Credentials →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
