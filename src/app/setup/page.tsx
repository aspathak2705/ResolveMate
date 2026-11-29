"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldCheck, Lock, Mail, User, KeyRound, CheckCircle2, AlertCircle, Terminal } from "lucide-react";

export default function EnterpriseSetupPage() {
  const router = useRouter();
  const [statusLoading, setStatusLoading] = React.useState(true);
  const [adminConfigured, setAdminConfigured] = React.useState(false);
  const [bootstrapAvailable, setBootstrapAvailable] = React.useState(false);

  const [token, setToken] = React.useState("");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  React.useEffect(() => {
    async function checkBootstrap() {
      try {
        const res = await fetch("/api/admin/bootstrap");
        if (res.ok) {
          const data = await res.json();
          setAdminConfigured(Boolean(data.administratorConfigured));
          setBootstrapAvailable(Boolean(data.bootstrapAvailable));
        }
      } catch {
        // handled cleanly below
      } finally {
        setStatusLoading(false);
      }
    }
    checkBootstrap();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 10) {
      setError("Administrator password must be at least 10 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bootstrap-token": token,
        },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || data.error || "Administrator setup failed.");
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Network error during setup.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-14">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Enterprise First-Time Setup
            </h1>
            <p className="text-sm text-muted-foreground">
              One-time initialization for your organization&apos;s primary ResolveMate administrator
            </p>
          </div>

          <Card className="border-border/60 shadow-lg bg-card/90">
            {statusLoading ? (
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                Checking enterprise initialization status...
              </CardContent>
            ) : adminConfigured ? (
              <CardContent className="p-8 text-center space-y-4">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                <div className="space-y-1">
                  <h2 className="text-lg font-bold">Enterprise Setup Complete</h2>
                  <p className="text-xs text-muted-foreground">
                    An administrator account is already configured. One-time setup is permanently disabled.
                    Additional staff and supervisor accounts are provisioned inside the Company Directory by your administrator.
                  </p>
                </div>
                <Link href="/login">
                  <Button className="mt-2">Proceed to Sign In</Button>
                </Link>
              </CardContent>
            ) : bootstrapAvailable ? (
              <>
                <CardHeader>
                  <CardTitle className="text-lg">Create First Administrator</CardTitle>
                  <CardDescription className="text-xs">
                    Enter your server setup token and choose your administrator email and password.
                    This form permanently disables itself after creation.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                      <Alert variant="destructive" className="py-2.5 text-xs flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    {success && (
                      <Alert className="py-2.5 text-xs flex items-center gap-2 border-emerald-500/30 bg-emerald-500/10 text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <AlertDescription>Administrator account created! Redirecting to Sign In...</AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="token" className="text-xs">One-Time Setup Token</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="token"
                          type="password"
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          placeholder="Enter ADMIN_BOOTSTRAP_TOKEN"
                          required
                          className="pl-9 h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-xs">Administrator Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Morgan"
                          required
                          className="pl-9 h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs">Work Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="admin@company.com"
                          required
                          className="pl-9 h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="password" className="text-xs">Password (minimum 10 characters)</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="pl-9 h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="confirmPassword" className="text-xs">Confirm Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          className="pl-9 h-9 text-sm"
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={submitting || success}>
                      {submitting ? "Creating Administrator..." : "Initialize First Administrator"}
                    </Button>
                  </form>
                </CardContent>
              </>
            ) : (
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Terminal className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <h2 className="text-sm font-bold text-foreground">
                      Secure Local Initialization Required
                    </h2>
                    <p>
                      No administrator account exists yet, and browser-based setup requires a server-side
                      <code className="mx-1 px-1 py-0.5 rounded bg-muted">ADMIN_BOOTSTRAP_TOKEN</code>.
                    </p>
                    <p>
                      To create your first enterprise administrator securely from your server terminal, run:
                    </p>
                    <pre className="p-3 rounded-lg bg-muted text-foreground font-mono text-xs overflow-x-auto">
                      npm run admin:bootstrap
                    </pre>
                    <p>
                      Once created, sign in on the <Link href="/login" className="text-primary underline">Sign In page</Link> and
                      provision employee and supervisor accounts from the Company Directory.
                    </p>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
