"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Application error boundary:", error.digest || error.message);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-cream text-brand-deep px-4">
      <div className="rm-card max-w-md w-full p-8 text-center space-y-5 bg-white shadow-lg">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 mx-auto">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-extrabold uppercase text-brand-deep">
            Something Went Wrong
          </h1>
          <p className="text-xs text-brand-deep/70 leading-relaxed">
            ResolveMate encountered an unexpected error while processing your request. Your saved data remains intact.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button onClick={reset} size="sm" className="gap-1.5 text-xs font-bold">
            <RotateCcw className="h-3.5 w-3.5" /> Try Again
          </Button>
          <Link href="/">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Home className="h-3.5 w-3.5" /> Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
