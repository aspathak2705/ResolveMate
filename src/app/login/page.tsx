"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Users, User, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { DEMO_USERS } from "@/db/seed-data";
import { UserRole } from "@/lib/permissions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      router.push("/directory");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickLogin(userRole: UserRole) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: userRole }),
      });
      if (res.ok) {
        router.push("/directory");
        router.refresh();
      } else {
        setError("Failed to switch role");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-2">Enterprise Authentication</Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-brand-deep">
              ResolveMate Access Portal
            </h1>
            <p className="text-sm text-brand-deep/70 mt-1 max-w-lg mx-auto">
              Simulate role-based access boundaries or sign in with your enterprise credentials.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Quick 1-Click Role Login Cards */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold uppercase tracking-wider text-brand-deep flex items-center gap-2">
                <Shield className="h-4 w-4 text-brand-venice" /> One-Click Role Simulator
              </h2>
              <p className="text-xs text-brand-deep/70 mb-3">
                Click any role below to instantly load its authenticated session cookie and experience its exact permissions.
              </p>

              <div className="space-y-3">
                {[
                  {
                    role: "administrator" as const,
                    name: "Administrator (Eleanor Vance)",
                    email: "admin@resolvemate.internal",
                    icon: Shield,
                    desc: "Full company intelligence, directory management, audit logs.",
                    badge: "Full Access",
                  },
                  {
                    role: "supervisor" as const,
                    name: "Supervisor (Dominic Zhao)",
                    email: "supervisor.shipping@resolvemate.internal",
                    icon: Lock,
                    desc: "Supervisor approval limits, action execution, policy oversight.",
                    badge: "Approver",
                  },
                  {
                    role: "employee" as const,
                    name: "Employee (Julian Thorne)",
                    email: "employee.cs@resolvemate.internal",
                    icon: Users,
                    desc: "Assigned investigations, internal directory, policy lookup.",
                    badge: "Internal",
                  },
                  {
                    role: "customer" as const,
                    name: "Customer (Sarah Jenkins)",
                    email: "sarah.jenkins@acmecorp.com",
                    icon: User,
                    desc: "Public view only. Emails, internal findings & supervisor notes strictly stripped.",
                    badge: "Restricted",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.role}
                      onClick={() => handleQuickLogin(item.role)}
                      disabled={loading}
                      className="w-full text-left rm-card p-4 hover:border-brand-venice transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-brand-cream border border-brand-cream-border text-brand-venice group-hover:bg-brand-venice group-hover:text-white transition-colors">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-bold uppercase text-brand-deep">
                              {item.name}
                            </span>
                            <Badge variant="secondary" className="text-[10px]">
                              {item.badge}
                            </Badge>
                          </div>
                          <span className="text-[11px] font-mono text-brand-deep/50 block">
                            {item.email}
                          </span>
                          <p className="text-[11px] text-brand-deep/70 mt-1">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-brand-venice group-hover:translate-x-1 transition-transform shrink-0 ml-2" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Manual Form Login */}
            <div className="rm-card p-6">
              <h2 className="font-display text-lg font-bold uppercase tracking-wider text-brand-deep mb-1">
                Standard Sign In
              </h2>
              <p className="text-xs text-brand-deep/60 mb-5">
                Enter your registered email and password to log in.
              </p>

              {error && (
                <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                    Work Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="e.g. admin@resolvemate.internal"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                    Password
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter password (demo: password123)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <p className="text-[10px] text-brand-deep/50 mt-1">
                    For all demo accounts, password is <span className="font-mono font-bold">password123</span>
                  </p>
                </div>

                <Button type="submit" disabled={loading} className="w-full mt-2 font-bold uppercase text-xs tracking-wider">
                  {loading ? "Authenticating..." : "Sign In to ResolveMate"}
                </Button>
              </form>

              <div className="mt-6 pt-4 border-t border-brand-venice/10 text-xs text-brand-deep/60 space-y-1">
                <span className="font-bold text-brand-deep block">Security Architecture Note:</span>
                <p>
                  Sessions are issued as secure, tamper-evident HTTP-only signed tokens via <span className="font-mono text-brand-venice">jose</span>.
                  Customer views are strictly quarantined from confidential company intelligence on the server.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
