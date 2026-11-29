"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldAlert,
  LogIn,
  LogOut,
  UserCheck,
  FileText,
  Building2,
  BookOpen,
  LayoutDashboard,
  Sparkles,
  UserPlus,
  Menu,
  X,
} from "lucide-react";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "customer" | "employee" | "supervisor" | "administrator";
}

interface HeaderProps {
  initialRole?: string;
}

export function Header({ initialRole: _initialRole }: HeaderProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    fetchUser();
  }, [pathname]);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setMobileOpen(false);
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "administrator":
        return "bg-rose-500/10 text-rose-700 border-rose-500/30";
      case "supervisor":
        return "bg-amber-500/10 text-amber-800 border-amber-500/30";
      case "employee":
        return "bg-cyan-500/10 text-cyan-800 border-cyan-500/30";
      default:
        return "bg-emerald-500/10 text-emerald-800 border-emerald-500/30";
    }
  };

  const navLinks = !user
    ? [
        { href: "/", label: "Overview", active: pathname === "/" },
        { href: "/intake", label: "File Complaint", active: pathname === "/intake" },
        { href: "/portal", label: "Track Status", active: pathname.startsWith("/portal") },
      ]
    : user.role === "customer"
    ? [
        { href: "/portal", label: "My Complaints", active: pathname.startsWith("/portal"), icon: FileText },
        { href: "/intake", label: "Submit New Complaint", active: pathname === "/intake", icon: Sparkles },
      ]
    : [
        {
          href: "/investigations",
          label:
            user.role === "supervisor"
              ? "Control Center"
              : user.role === "administrator"
              ? "Operations Deck"
              : "Assigned Tasks",
          active: pathname.startsWith("/investigations"),
          icon: LayoutDashboard,
        },
        { href: "/directory", label: "Company Directory", active: pathname.startsWith("/directory"), icon: Building2 },
        { href: "/policies", label: "Operating Policies", active: pathname.startsWith("/policies"), icon: BookOpen },
        ...(user.role === "administrator"
          ? [{ href: "/intelligence", label: "Governance & Audit", active: pathname.startsWith("/intelligence"), icon: UserCheck }]
          : []),
      ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand + Desktop Nav */}
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-foreground text-base">
                Resolve<span className="text-primary">Mate</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                Autonomous Resolution
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navLinks.map((item) => {
              const Icon = "icon" in item ? item.icon : undefined;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                    item.active
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Account Actions + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {loading ? (
            <div className="h-8 w-20 animate-pulse rounded bg-muted/30" />
          ) : user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden lg:flex flex-col items-end max-w-[180px]">
                <span className="text-xs font-medium text-foreground truncate w-full text-right">{user.name}</span>
                <span className="text-[11px] text-muted-foreground truncate w-full text-right">{user.email}</span>
              </div>
              <Badge
                variant="outline"
                className={`capitalize text-xs font-medium px-2 py-0.5 border ${getRoleBadgeVariant(user.role)}`}
              >
                {user.role}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="hidden sm:inline-flex text-muted-foreground hover:text-foreground hover:bg-muted/50 gap-1.5 h-9 px-2.5"
                title="Log out of ResolveMate"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">Sign Out</span>
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground h-9 px-3 gap-1.5">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="h-9 px-3 gap-1.5 font-medium shadow-sm">
                  <UserPlus className="h-4 w-4" />
                  Register
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg border border-border/60 text-foreground hover:bg-muted/50 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/40 bg-background px-4 py-4 space-y-3 shadow-lg">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((item) => {
              const Icon = "icon" in item ? item.icon : undefined;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] ${
                    item.active
                      ? "text-primary bg-primary/10"
                      : "text-foreground/80 hover:bg-muted/50"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-border/40">
            {user ? (
              <div className="space-y-3">
                <div className="px-3 text-xs">
                  <p className="font-semibold text-foreground truncate">{user.name}</p>
                  <p className="text-muted-foreground truncate">{user.email}</p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full justify-center gap-2 min-h-[44px] text-sm"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="w-full">
                  <Button variant="outline" className="w-full min-h-[44px] gap-1.5 text-sm">
                    <LogIn className="h-4 w-4" /> Sign In
                  </Button>
                </Link>
                <Link href="/signup" className="w-full">
                  <Button className="w-full min-h-[44px] gap-1.5 text-sm">
                    <UserPlus className="h-4 w-4" /> Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
