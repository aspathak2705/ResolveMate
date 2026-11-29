"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Mail,
  Building2,
  FileText,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { formatDate, formatShortDate } from "@/lib/utils";

interface TicketDetailData {
  ticket: {
    id: string;
    ticketNumber: string;
    title: string;
    description: string;
    customerEmail: string;
    customerName: string;
    orderNumber: string;
    category: string;
    priority: "low" | "medium" | "high" | "urgent";
    status: string;
    resolutionStatus?: string | null;
    resolutionOutcome?: string | null;
    resolvedAt?: string | null;
    assignedDepartmentId: string | null;
    desiredResolution: string | null;
    confirmationEmailStatus: "sent" | "failed" | "unconfigured" | "pending";
    confirmationEmailId: string | null;
    createdAt: string;
    updatedAt: string;
  };
  actions?: Array<{
    id: string;
    actionType: string;
    description: string;
    amount: number;
    currency: string;
    status: string;
    verificationStatus: string;
    providerReference: string | null;
  }>;
  events: Array<{
    id: string;
    eventType: string;
    actorType: string;
    actorName: string;
    title: string;
    detail: string | null;
    createdAt: string;
    metadata: Record<string, any>;
  }>;
  department: {
    name: string;
    code: string;
    slaHours: number;
    description: string;
  } | null;
}

export default function TicketTrackingPage() {
  const params = useParams();
  const ticketId = params.id as string;
  const [data, setData] = React.useState<TicketDetailData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [needsEmailVerify, setNeedsEmailVerify] = React.useState(false);
  const [verifyEmail, setVerifyEmail] = React.useState("");

  const loadTicket = React.useCallback(async (emailOverride?: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = emailOverride ? `?email=${encodeURIComponent(emailOverride.trim())}` : "";
      const res = await fetch(`/api/tickets/${ticketId}${qs}`);
      const result = await res.json();
      if (res.status === 401) {
        setNeedsEmailVerify(true);
        setError(result.message || "Enter your email address to verify ticket ownership.");
        return;
      }
      if (!res.ok || !result.ticket) {
        setNeedsEmailVerify(false);
        setError(result.error || "Ticket not found or access restricted.");
        return;
      }
      setNeedsEmailVerify(false);
      setData(result);
    } catch (err: any) {
      setError(err.message || "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  React.useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
        <Header />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-12">
          <div className="rm-card p-8 h-96 animate-pulse space-y-4">
            <div className="h-6 bg-brand-cream-border rounded w-1/3" />
            <div className="h-10 bg-brand-cream-border rounded w-3/4" />
            <div className="h-32 bg-brand-cream-border/50 rounded" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
        <Header />
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-16 text-center">
          <div className="rm-card p-10 space-y-4">
            <AlertCircle className="h-12 w-12 text-amber-600 mx-auto" />
            <h2 className="font-display text-2xl font-bold uppercase text-brand-deep">
              {needsEmailVerify ? "Verify Ticket Ownership" : "Ticket Access Restricted"}
            </h2>
            <p className="text-xs text-brand-deep/70">{error}</p>
            {needsEmailVerify && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (verifyEmail.trim()) loadTicket(verifyEmail);
                }}
                className="flex flex-col sm:flex-row gap-2 pt-2"
              >
                <input
                  type="email"
                  required
                  value={verifyEmail}
                  onChange={(e) => setVerifyEmail(e.target.value)}
                  placeholder="Enter customer email used on ticket"
                  className="flex-1 h-9 rounded-lg border border-brand-cream-border bg-white px-3 text-xs"
                />
                <Button type="submit" size="sm" className="text-xs font-bold">
                  Verify & View
                </Button>
              </form>
            )}
            <div className="pt-2">
              <Link href="/portal">
                <Button size="sm">Back to Customer Portal</Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const { ticket, events, department } = data;

  // Lifecycle steps:
  const lifecycleSteps = [
    { id: "submitted", label: "Submitted" },
    { id: "triaged", label: "AI Triaged" },
    { id: "investigating", label: "Investigating" },
    { id: "action_pending", label: "Action Review" },
    { id: "resolved", label: "Verified & Resolved" },
  ];

  const currentStepIndex = lifecycleSteps.findIndex((s) => s.id === ticket.status);
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Back Link & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-venice hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to My Complaints
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-brand-deep/60">Filed on:</span>
            <span className="font-mono text-xs font-bold text-brand-deep">
              {formatDate(ticket.createdAt)}
            </span>
          </div>
        </div>

        {/* Canonical Ticket Banner */}
        <div className="rm-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-brand-venice/10">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="font-mono text-sm font-bold text-white bg-brand-venice px-3 py-1 rounded-md">
                  {ticket.ticketNumber}
                </span>
                <span className="font-mono text-xs font-semibold text-brand-deep/60 bg-brand-cream px-2 py-0.5 rounded border border-brand-cream-border">
                  Order: {ticket.orderNumber}
                </span>
                <Badge variant="outline" className="text-xs">
                  {ticket.category}
                </Badge>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-brand-deep leading-tight">
                {ticket.title}
              </h1>
            </div>

            {/* Email Dispatch State Pill */}
            <div className="flex flex-col sm:items-end">
              <span className="text-[10px] uppercase font-bold text-brand-deep/50 tracking-wider">
                Outbound Email Confirmation
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                {ticket.confirmationEmailStatus === "sent" ? (
                  <Badge variant="success" className="gap-1 text-xs">
                    <CheckCircle2 className="h-3 w-3" /> Dispatched via Resend
                  </Badge>
                ) : ticket.confirmationEmailStatus === "unconfigured" ? (
                  <Badge variant="outline" className="gap-1 text-xs text-amber-900 border-amber-300 bg-amber-50">
                    <HelpCircle className="h-3 w-3" /> Provider Unconfigured
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="gap-1 text-xs">
                    <AlertCircle className="h-3 w-3" /> Delivery Failed
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Verified Resolution Outcome Banner */}
          {(ticket.resolutionStatus === "resolved" || ticket.status === "resolved") && (
            <div className="p-6 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-800 font-display font-bold uppercase text-sm">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>Official Verified Resolution</span>
                </div>
                {ticket.resolvedAt && (
                  <span className="text-[11px] font-mono text-emerald-800/80">
                    Verified on {formatDate(ticket.resolvedAt)}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium leading-relaxed text-emerald-900">
                {ticket.resolutionOutcome ||
                  "Complaint investigation and all remediation actions have concluded and verified."}
              </p>

              {data.actions && data.actions.length > 0 && (
                <div className="pt-2 border-t border-emerald-200/80 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                    Completed Remediations
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {data.actions.map((act) => (
                      <div
                        key={act.id}
                        className="p-3 rounded-lg bg-white border border-emerald-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-emerald-950 uppercase text-[11px] block">
                            {act.actionType.replace("_", " ")}
                          </span>
                          <span className="text-emerald-800/80">{act.description}</span>
                        </div>
                        {act.providerReference && (
                          <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 ml-2">
                            {act.providerReference}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LIFECYCLE PROGRESS BAR */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-brand-deep">
                Ticket Lifecycle Progression
              </span>
              <span className="text-xs font-semibold text-brand-venice capitalize">
                Status: {ticket.status.replace("_", " ")}
              </span>
            </div>

            <div className="relative flex items-center justify-between w-full">
              {/* Connector line */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-brand-cream-border z-0" />
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand-venice transition-all duration-500 z-0"
                style={{ width: `${(activeIndex / (lifecycleSteps.length - 1)) * 100}%` }}
              />

              {lifecycleSteps.map((step, idx) => {
                const isPassed = idx <= activeIndex;
                const isCurrent = idx === activeIndex;
                return (
                  <div key={step.id} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCurrent
                          ? "bg-brand-venice text-white ring-4 ring-brand-rock/30"
                          : isPassed
                          ? "bg-brand-venice text-white"
                          : "bg-white border-2 border-brand-cream-border text-brand-deep/50"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-[10px] mt-1.5 uppercase tracking-wider font-bold text-center max-w-[70px] ${
                        isPassed ? "text-brand-venice" : "text-brand-deep/40"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Issue Summary & Desired Resolution */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-brand-venice/10 text-xs">
            <div className="md:col-span-2 p-4 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">
                Customer Issue Description
              </span>
              <p className="text-brand-deep leading-relaxed">{ticket.description}</p>
            </div>

            <div className="p-4 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">
                Customer Desired Resolution
              </span>
              <p className="font-bold text-brand-venice">{ticket.desiredResolution || "Not specified"}</p>
            </div>
          </div>
        </div>

        {/* TWO-COLUMN DETAILS: Timeline & What Happens Next */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Column 1 & 2: Public Event Timeline */}
          <div className="lg:col-span-2 rm-card p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-brand-venice/10">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-venice" />
                <h3 className="font-display text-lg font-bold uppercase text-brand-deep">
                  Chronological Milestone Timeline
                </h3>
              </div>
              <Badge variant="secondary" className="text-[10px]">
                {events.length} Milestones
              </Badge>
            </div>

            {/* Timeline Events */}
            <div className="space-y-6 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-brand-venice/20">
              {events.map((evt) => (
                <div key={evt.id} className="relative">
                  <div className="absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-brand-venice shadow-xs" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold uppercase text-brand-deep">
                        {evt.title}
                      </span>
                      <span className="font-mono text-[11px] text-brand-deep/50">
                        {formatDate(evt.createdAt)}
                      </span>
                    </div>

                    {evt.detail && (
                      <p className="text-xs text-brand-deep/75 leading-relaxed">{evt.detail}</p>
                    )}

                    <div className="flex items-center gap-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-brand-deep/40">
                      <span>Logged by: {evt.actorName}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: What Happens Next & Department Attribution */}
          <div className="space-y-6">
            {/* Responsible Department Card */}
            <div className="rm-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-brand-venice" />
                <h3 className="font-display text-base font-bold uppercase text-brand-deep">
                  Assigned Resolution Division
                </h3>
              </div>

              {department ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
                    <span className="font-mono text-[10px] font-bold text-white bg-brand-venice px-2 py-0.5 rounded">
                      {department.code}
                    </span>
                    <h4 className="font-display text-base font-bold uppercase text-brand-deep mt-1">
                      {department.name}
                    </h4>
                    <p className="text-[11px] text-brand-deep/70 mt-1 leading-relaxed">
                      {department.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-brand-deep/60">Standard Turnaround SLA:</span>
                    <span className="font-bold font-mono text-brand-venice">
                      {department.slaHours} Hours
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-brand-deep/60">
                  Triage in progress. Division will be assigned shortly.
                </p>
              )}
            </div>

            {/* Next Steps Guidance */}
            <div className="rm-card-cream p-6 space-y-3 text-xs leading-relaxed">
              <div className="flex items-center gap-2 font-display text-sm font-bold uppercase text-brand-deep">
                <Sparkles className="h-4 w-4 text-brand-venice" /> What Happens Next
              </div>
              <p className="text-brand-deep/75">
                Our autonomous teammate coordinates with internal warehouse, shipping, and quality teams.
                When action (such as a replacement item dispatch or refund) is approved, updates will appear in this timeline immediately.
              </p>
              <div className="pt-2 border-t border-brand-cream-border flex items-center gap-1.5 text-[11px] text-brand-venice font-bold">
                <ShieldCheck className="h-3.5 w-3.5" /> No further customer action required.
              </div>
            </div>

            {/* Security Boundary Notice */}
            <div className="p-4 rounded-xl bg-white border border-brand-venice/10 text-[11px] text-brand-deep/60 space-y-1">
              <span className="font-bold text-brand-deep flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5 text-brand-venice" /> Server Authorization Policy
              </span>
              <p>
                Confidential employee discussions, internal task forms, and supervisor review remarks remain
                shielded on the server.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
