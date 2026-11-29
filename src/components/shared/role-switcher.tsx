"use client";

import * as React from "react";
import { UserRole } from "@/lib/permissions";
import { Shield, User, Users, Lock, ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoleSwitcherProps {
  currentRole: UserRole;
  onRoleChange?: (newRole: UserRole) => void;
  className?: string;
}

const ROLES: { id: UserRole; label: string; icon: any; color: string; desc: string }[] = [
  {
    id: "administrator",
    label: "Administrator",
    icon: Shield,
    color: "bg-red-900 text-white border-red-700",
    desc: "Full company intelligence, audit logs, and directory access",
  },
  {
    id: "supervisor",
    label: "Supervisor",
    icon: Lock,
    color: "bg-brand-venice text-white border-brand-venice-dark",
    desc: "Approval limits, department oversight, action execution",
  },
  {
    id: "employee",
    label: "Employee",
    icon: Users,
    color: "bg-brand-rock text-brand-deep border-brand-rock-dark",
    desc: "Assigned investigations, internal directory, policies",
  },
  {
    id: "customer",
    label: "Customer",
    icon: User,
    color: "bg-amber-100 text-amber-950 border-amber-300",
    desc: "Public view: strictly no internal emails or private evidence",
  },
];

export function RoleSwitcher({ currentRole, onRoleChange, className }: RoleSwitcherProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const activeRole = ROLES.find((r) => r.id === currentRole) || ROLES[0];

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSelectRole(role: UserRole) {
    if (role === currentRole) {
      setIsOpen(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        if (onRoleChange) onRoleChange(role);
        window.location.reload();
      }
    } catch (err) {
      console.error("Failed to switch role", err);
    } finally {
      setLoading(false);
      setIsOpen(false);
    }
  }

  const ActiveIcon = activeRole.icon;

  return (
    <div className={cn("relative inline-block text-left", className)} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg border border-brand-venice/20 bg-white px-3 py-1.5 text-xs font-medium text-brand-deep shadow-xs hover:bg-brand-cream/60 transition-all focus:outline-none focus:ring-2 focus:ring-brand-venice"
        aria-label="Switch User Role"
      >
        <span className="flex items-center gap-1.5">
          <span className="text-brand-deep/50 text-[11px] uppercase tracking-wider font-bold">Role:</span>
          <span className="flex items-center gap-1 font-bold text-brand-venice">
            <ActiveIcon className="h-3.5 w-3.5" />
            {activeRole.label}
          </span>
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-brand-deep/40 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-brand-venice/15 bg-white p-2 shadow-elevated animate-in fade-in zoom-in-95">
          <div className="px-3 py-2 border-b border-brand-cream-border mb-1">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-brand-deep">
              Simulate Role Security
            </p>
            <p className="text-[11px] text-brand-deep/60 leading-tight">
              Test server-side boundaries & data filters instantly.
            </p>
          </div>

          <div className="space-y-1">
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = role.id === currentRole;
              return (
                <button
                  key={role.id}
                  onClick={() => handleSelectRole(role.id)}
                  className={cn(
                    "w-full flex items-start gap-2.5 rounded-lg p-2.5 text-left text-xs transition-colors",
                    isSelected ? "bg-brand-cream/80 text-brand-deep font-semibold" : "hover:bg-brand-cream/40 text-brand-deep/80"
                  )}
                >
                  <div className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded", role.color)}>
                    <Icon className="h-3 w-3" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-deep">{role.label}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-brand-venice" />}
                    </div>
                    <p className="text-[10px] text-brand-deep/60 leading-tight mt-0.5 line-clamp-1">
                      {role.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
