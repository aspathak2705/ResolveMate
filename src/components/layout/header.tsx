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

export function Header({ initialRole }: HeaderProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "administrator":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "supervisor":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "employee":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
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

          {/* Navigation links based on role */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {!user ? (
              // Public / Unauthenticated
              <>
                <Link
                  href="/"
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    pathname === "/"
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  Overview
                </Link>
                <Link
                  href="/intake"
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    pathname === "/intake"
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  File Complaint
                </Link>
                <Link
                  href="/portal"
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    pathname.startsWith("/portal")
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  Track Status
                </Link>
              </>
            ) : user.role === "customer" ? (
              // Customer
              <>
                <Link
                  href="/portal"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                    pathname.startsWith("/portal")
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  My Complaints
                </Link>
                <Link
                  href="/intake"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                    pathname === "/intake"
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  Submit New Complaint
                </Link>
              </>
            ) : (
              // Internal Staff (Employee, Supervisor, Administrator)
              <>
                <Link
                  href="/investigations"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                    pathname.startsWith("/investigations")
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {user.role === "supervisor"
                    ? "Control Center"
                    : user.role === "administrator"
                    ? "Operations Deck"
                    : "Assigned Tasks"}
                </Link>
                <Link
                  href="/directory"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                    pathname.startsWith("/directory")
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  Company Directory
                </Link>
                <Link
                  href="/policies"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                    pathname.startsWith("/policies")
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  Operating Policies
                </Link>
                {user.role === "administrator" && (
                  <Link
                    href="/intelligence"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                      pathname.startsWith("/intelligence")
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    Governance & Audit
                  </Link>
                )}
              </>
            )}
          </nav>
        </div>

        {/* User Account Actions */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="h-8 w-20 animate-pulse rounded bg-muted/30" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-medium text-foreground">{user.name}</span>
                <span className="text-[11px] text-muted-foreground">{user.email}</span>
              </div>
              <Badge
                variant="outline"
                className={`capitalize text-xs font-medium px-2 py-0.5 border ${getRoleBadgeVariant(
                  user.role
                )}`}
              >
                {user.role}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:text-foreground hover:bg-muted/50 gap-1.5 h-8 px-2.5"
                title="Log out of ResolveMate"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground h-8 px-3 gap-1.5"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="h-8 px-3 gap-1.5 font-medium shadow-sm">
                  <UserPlus className="h-4 w-4" />
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
