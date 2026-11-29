import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SearchX, Home, FileText } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="rm-card max-w-md w-full p-8 text-center space-y-5 bg-white shadow-lg">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-venice/10 text-brand-venice mx-auto">
            <SearchX className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-venice">
              404 Not Found
            </span>
            <h1 className="font-display text-3xl font-extrabold uppercase text-brand-deep">
              Page Not Found
            </h1>
            <p className="text-xs text-brand-deep/70 leading-relaxed">
              The page or resolution record you requested could not be found or you do not have permission to view it.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/">
              <Button size="sm" className="gap-1.5 text-xs font-bold">
                <Home className="h-3.5 w-3.5" /> Home
              </Button>
            </Link>
            <Link href="/portal">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <FileText className="h-3.5 w-3.5" /> Customer Portal
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
