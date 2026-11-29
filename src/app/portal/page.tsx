"use client";

import * as React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  FileText,
  Clock,
  ArrowRight,
  PlusCircle,
  Inbox,
  CheckCircle2,
  AlertTriangle,
  Briefcase,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { formatShortDate } from "@/lib/utils";

interface TicketItem {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  orderNumber: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "submitted" | "triaged" | "investigating" | "action_pending" | "action_approved" | "verifying" | "resolved" | "closed";
  assignedDepartmentId: string | null;
  createdAt: string;
}

export default function CustomerPortalPage() {
  const [tickets, setTickets] = React.useState<TicketItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadTickets() {
      try {
        const res = await fetch("/api/tickets");
        const data = await res.json();
        if (data.success && data.data) {
          setTickets(data.data);
        }
      } catch (err) {
        console.error("Failed to load tickets", err);
      } finally {
        setLoading(false);
      }
    }
    loadTickets();
  }, []);

  const statusBadges: Record<string, { label: string; variant: "success" | "warning" | "default" | "secondary" | "destructive" | "outline" }> = {
    submitted: { label: "Complaint Submitted", variant: "warning" },
    triaged: { label: "AI Triaged", variant: "secondary" },
    investigating: { label: "Investigation Underway", variant: "default" },
    action_pending: { label: "Action Pending Approval", variant: "warning" },
    action_approved: { label: "Action Approved", variant: "success" },
    verifying: { label: "Verifying Outcome", variant: "secondary" },
    resolved: { label: "Verified & Resolved", variant: "success" },
    closed: { label: "Closed", variant: "outline" },
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-venice mb-1">
              <span>Customer Portal</span>
              <span>/</span>
              <span>Track Active Complaints</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
              Customer Resolution Hub
            </h1>
            <p className="text-sm text-brand-deep/75 mt-1 max-w-2xl font-normal">
              View real-time status, timeline milestones, and verified actions for your submitted complaints.
            </p>
          </div>

          <Link href="/intake">
            <Button size="lg" className="gap-2 text-xs font-bold font-display uppercase tracking-wider shadow-sm">
              <PlusCircle className="h-4 w-4" /> File New Complaint
            </Button>
          </Link>
        </div>

        {/* Security Isolation Notice */}
        <div className="p-3.5 mb-8 rounded-xl bg-white border border-brand-venice/15 flex items-center justify-between text-xs text-brand-deep/80 shadow-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Customer Security Boundary Active:</strong> You are viewing verified public milestones.
              Confidential internal employee notes and private discussions are strictly quarantined.
            </span>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex text-[10px]">
            Server-Side Filtered
          </Badge>
        </div>

        {/* Ticket List */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rm-card p-6 h-36 animate-pulse space-y-3">
                <div className="h-4 bg-brand-cream-border rounded w-1/4" />
                <div className="h-6 bg-brand-cream-border rounded w-3/4" />
                <div className="h-4 bg-brand-cream-border rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div className="rm-card p-12 text-center max-w-lg mx-auto my-12 space-y-4">
            <Inbox className="h-12 w-12 text-brand-rock mx-auto" />
            <h3 className="font-display text-2xl font-bold uppercase text-brand-deep">
              No Complaints on File
            </h3>
            <p className="text-xs text-brand-deep/70 max-w-sm mx-auto leading-relaxed">
              You do not have any complaints in progress. If you encountered an order defect, late delivery, or billing discrepancy, file a ticket now.
            </p>
            <Link href="/intake">
              <Button size="sm" className="mt-2 text-xs font-bold uppercase">
                File a Complaint Now
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((t) => {
              const badgeCfg = statusBadges[t.status] || statusBadges.submitted;
              return (
                <Link
                  key={t.id}
                  href={`/portal/${t.ticketNumber}`}
                  className="rm-card rm-card-hover p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 block group transition-all"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-venice bg-brand-rock/20 px-2 py-0.5 rounded">
                        {t.ticketNumber}
                      </span>
                      <span className="text-xs font-semibold text-brand-deep/60">
                        Order #{t.orderNumber}
                      </span>
                      <span className="text-xs text-brand-deep/40">•</span>
                      <span className="text-xs font-semibold text-brand-deep/80">
                        {t.category}
                      </span>
                      <Badge variant={badgeCfg.variant} className="text-[10px] uppercase font-bold">
                        {badgeCfg.label}
                      </Badge>
                    </div>

                    <h3 className="font-display text-lg font-bold uppercase text-brand-deep group-hover:text-brand-venice transition-colors">
                      {t.title}
                    </h3>

                    <p className="text-xs text-brand-deep/70 line-clamp-1">
                      {t.description}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-brand-venice/5 shrink-0 gap-1 text-xs">
                    <span className="text-[11px] text-brand-deep/50">
                      Filed: {formatShortDate(t.createdAt)}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-brand-venice group-hover:translate-x-1 transition-transform">
                      Track Progress <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
