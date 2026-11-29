"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert, Lock, Mail, ArrowRight, AlertCircle, Info } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [needsAdminSetup, setNeedsAdminSetup] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/admin/bootstrap")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.administratorConfigured === false) {
          setNeedsAdminSetup(true);
        }
      })
      .catch(() => {});
  }, []);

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
        setError(data.error || data.message || "Invalid email or password.");
        return;
      }

      const destination = data.redirectTo || (data.user?.role === "customer" ? "/portal" : "/investigations");
      router.push(destination);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-sm">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Sign In to ResolveMate</h1>
            <p className="text-sm text-muted-foreground">
              Enter your enterprise credentials or customer account details
            </p>
          </div>

          <Card className="border-border/60 shadow-lg bg-card/90 backdrop-blur">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-lg">Account Authentication</CardTitle>
              <CardDescription className="text-xs">
                Access your personalized workspace based on your assigned enterprise role.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="py-2.5 text-xs flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-medium">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loading}
                      className="pl-9 h-9 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-xs font-medium">
                      Password
                    </Label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="pl-9 h-9 text-sm"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full h-9 text-sm font-medium mt-2" disabled={loading}>
                  {loading ? "Authenticating..." : "Sign In"}
                  {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>

              <div className="mt-4 p-3 rounded-lg bg-muted/40 border border-border/40 text-[11px] text-muted-foreground space-y-1.5">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-medium text-foreground">How Enterprise Access Works</p>
                    <p>
                      Employee and supervisor accounts are provisioned by your organization&apos;s administrator
                      and cannot self-register with elevated permissions.
                    </p>
                    <p>
                      The initial administrator account is created once through a secure one-time setup process.
                    </p>
                    {needsAdminSetup && (
                      <p className="pt-1">
                        <Link href="/setup" className="text-primary font-semibold hover:underline">
                          First-time organization setup needed? Initialize administrator →
                        </Link>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col border-t border-border/40 pt-4 text-center">
              <p className="text-xs text-muted-foreground">
                Customer without an account?{" "}
                <Link href="/signup" className="text-primary font-medium hover:underline">
                  Create customer account
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
