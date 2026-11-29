"use client";

import * as React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Compass,
  FileCheck2,
  Clock,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Inbox,
  Send,
  Building2,
  Layers,
  FileText,
  DollarSign,
  Package,
  CreditCard,
  Truck,
  Check,
  X,
  History,
  Lock,
} from "lucide-react";
import { formatDate, formatShortDate } from "@/lib/utils";

export default function InvestigationWorkspacePage() {
  const [data, setData] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isForbidden, setIsForbidden] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"hub" | "supervisor" | "audit">("hub");
  const [dispatchingTicketId, setDispatchingTicketId] = React.useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = React.useState<any | null>(null);
  const [actionProcessing, setActionProcessing] = React.useState<string | null>(null);
  const [proposeModalOpen, setProposeModalOpen] = React.useState(false);
  const [resolveModalOpen, setResolveModalOpen] = React.useState(false);

  // Propose action form state
  const [newActionType, setNewActionType] = React.useState<string>("full_refund");
  const [newActionDesc, setNewActionDesc] = React.useState("");
  const [newActionAmount, setNewActionAmount] = React.useState<number>(100); // In dollars for input
  const [resolutionOutcomeText, setResolutionOutcomeText] = React.useState("");

  const fetchWorkspace = React.useCallback(async () => {
    setLoading(true);
    setIsForbidden(false);
    try {
      const res = await fetch("/api/investigations");
      if (res.status === 403) {
        setIsForbidden(true);
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
        if (json.tickets.length > 0 && !selectedTicket) {
          setSelectedTicket(json.tickets[0]);
        } else if (selectedTicket) {
          const updated = json.tickets.find((t: any) => t.id === selectedTicket.id);
          if (updated) setSelectedTicket(updated);
        }
      }
    } catch (err) {
      console.error("Failed to load workspace", err);
    } finally {
      setLoading(false);
    }
  }, [selectedTicket]);

  React.useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  async function handleDispatchInvestigation(ticketId: string) {
    setDispatchingTicketId(ticketId);
    try {
      const res = await fetch("/api/investigations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId }),
      });
      const result = await res.json();
      if (result.success) {
        await fetchWorkspace();
      } else {
        alert(`Dispatch error: ${result.message || result.error}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setDispatchingTicketId(null);
    }
  }

  async function handleDecideApproval(approvalId: string, decision: "approved" | "rejected") {
    setActionProcessing(approvalId);
    try {
      const res = await fetch("/api/approvals/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approvalId,
          decision,
          notes: decision === "approved" ? "Authorized by supervisor under policy ceiling." : "Rejected by supervisor.",
        }),
      });
      const result = await res.json();
      if (result.success) {
        await fetchWorkspace();
      } else {
        alert(`Approval error: ${result.error}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setActionProcessing(null);
    }
  }

  async function handleExecuteAction(actionId: string) {
    setActionProcessing(actionId);
    try {
      const res = await fetch("/api/actions/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionId }),
      });
      const result = await res.json();
      if (result.success) {
        await fetchWorkspace();
      } else {
        alert(`Execution blocked: ${result.error}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setActionProcessing(null);
    }
  }

  async function handleVerifyAction(actionId: string) {
    setActionProcessing(actionId);
    try {
      const res = await fetch("/api/actions/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionId }),
      });
      const result = await res.json();
      if (result.success) {
        await fetchWorkspace();
      } else {
        alert(`Verification error: ${result.error}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setActionProcessing(null);
    }
  }

  async function handleProposeAction(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket) return;
    setActionProcessing("propose");
    try {
      const res = await fetch("/api/actions/propose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          actionType: newActionType,
          description: newActionDesc || `Remediation: ${newActionType.replace("_", " ")}`,
          amount: Math.round(newActionAmount * 100), // convert dollars to cents
          currency: "USD",
        }),
      });
      const result = await res.json();
      if (result.success) {
        setProposeModalOpen(false);
        setNewActionDesc("");
        await fetchWorkspace();
      } else {
        alert(`Failed to propose action: ${result.error || result.message}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setActionProcessing(null);
    }
  }

  async function handleResolveTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket) return;
    setActionProcessing("resolve");
    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolutionOutcome: resolutionOutcomeText || "Verified resolution executed in accordance with company policy.",
          notifyCustomer: true,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setResolveModalOpen(false);
        setResolutionOutcomeText("");
        await fetchWorkspace();
      } else {
        alert(`Resolution gate blocked: ${result.error}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setActionProcessing(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-venice mb-1">
              <span>Operations Board</span>
              <span>/</span>
              <span>Resolution & Supervisor Center</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
              Resolution Operations Hub
            </h1>
            <p className="text-sm text-brand-deep/75 mt-1 max-w-2xl font-normal">
              Autonomous resolution teammate and supervisor command center. Coordinates AI investigations,
              enforces policy ceilings, executes business remediations, and verifies customer outcomes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchWorkspace}
              className="gap-1.5 text-xs bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Refresh Hub
            </Button>
          </div>
        </div>

        {/* FORBIDDEN ACCESS BOUNDARY (CUSTOMER ROLE) */}
        {isForbidden ? (
          <div className="rm-card p-12 max-w-2xl mx-auto my-12 text-center space-y-4 border-amber-300 bg-amber-50/60">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 mx-auto">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold uppercase text-brand-deep">
              Confidential Internal Workspace (403 Forbidden)
            </h2>
            <p className="text-xs text-brand-deep/70 max-w-md mx-auto leading-relaxed">
              Customer accounts cannot access internal task routing, supervisor control decks, or confidential financial actions.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link href="/portal">
                <Button variant="default" size="sm" className="gap-2 text-xs">
                  Go to Customer Portal
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="sm" className="gap-2 text-xs">
                  Sign In with Staff Account
                </Button>
              </Link>
            </div>
          </div>
        ) : loading ? (
          <div className="rm-card p-8 h-96 animate-pulse space-y-4">
            <div className="h-6 bg-brand-cream-border rounded w-1/4" />
            <div className="h-10 bg-brand-cream-border rounded w-1/2" />
            <div className="h-48 bg-brand-cream-border/50 rounded" />
          </div>
        ) : data ? (
          <div className="space-y-8">
            {/* Operational Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Total Tickets</span>
                <p className="font-display text-2xl font-bold text-brand-deep">{data.stats.totalTickets}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Investigating</span>
                <p className="font-display text-2xl font-bold text-brand-venice">{data.stats.inInvestigation}</p>
              </div>

              <div className="rm-card p-4 space-y-1 bg-amber-50/60 border-amber-200">
                <span className="text-[10px] uppercase font-bold text-amber-800">Pending Approvals</span>
                <p className="font-display text-2xl font-bold text-amber-700">{data.stats.pendingApprovals}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Executed Actions</span>
                <p className="font-display text-2xl font-bold text-emerald-700">{data.stats.actionsExecuted}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Supervisor Escalations</span>
                <p className="font-display text-2xl font-bold text-red-700">{data.stats.escalatedToSupervisor}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Ready For Action</span>
                <p className="font-display text-2xl font-bold text-brand-rock-dark">{data.stats.readyForAction}</p>
              </div>
            </div>

            {/* TAB SELECTOR */}
            <div className="flex flex-wrap items-center gap-2 border-b border-brand-venice/15 pb-3">
              <Button
                variant={activeTab === "hub" ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab("hub")}
                className="gap-2 text-xs font-bold uppercase tracking-wider"
              >
                <Compass className="h-4 w-4" /> Investigation & Remediation Deck
              </Button>

              {(data.role === "supervisor" || data.role === "administrator") && (
                <>
                  <Button
                    variant={activeTab === "supervisor" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveTab("supervisor")}
                    className="gap-2 text-xs font-bold uppercase tracking-wider relative"
                  >
                    <ShieldCheck className="h-4 w-4" /> Supervisor Control Center
                    {data.pendingApprovals.length > 0 && (
                      <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-red-600 text-white font-bold">
                        {data.pendingApprovals.length}
                      </span>
                    )}
                  </Button>

                  <Button
                    variant={activeTab === "audit" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveTab("audit")}
                    className="gap-2 text-xs font-bold uppercase tracking-wider"
                  >
                    <History className="h-4 w-4" /> Immutable Audit Trail
                  </Button>
                </>
              )}
            </div>

            {/* TAB 1: INVESTIGATION & REMEDIATION DECK */}
            {activeTab === "hub" && (
              data.tickets.length === 0 ? (
                <div className="rm-card p-16 text-center space-y-4 max-w-2xl mx-auto my-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-venice/10 text-brand-venice mx-auto border border-brand-venice/20">
                    <Inbox className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-brand-deep">
                    No Complaints Active in Queue
                  </h3>
                  <p className="text-xs text-brand-deep/70 max-w-md mx-auto leading-relaxed">
                    New customer complaints filed via the customer portal or voice assistant will automatically trigger AI investigations and appear here.
                  </p>
                  <div className="pt-2">
                    <Link href="/intake">
                      <Button size="sm" className="gap-2 text-xs font-bold uppercase">
                        <Sparkles className="h-3.5 w-3.5" /> File a New Complaint
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Ticket Queue (5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-brand-deep">
                      Canonical Ticket Queue ({data.tickets.length})
                    </h3>
                    <span className="text-[11px] text-brand-deep/50 font-mono">Select to inspect</span>
                  </div>

                  <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
                    {data.tickets.map((t: any) => {
                      const isSelected = selectedTicket?.id === t.id;
                      const ticketTasks = data.tasks.filter((tsk: any) => tsk.ticketId === t.id);
                      const ticketActions = data.actions.filter((a: any) => a.ticketId === t.id);
                      const isEscalated = t.investigationStatus === "escalated_to_supervisor";
                      const isResolved = t.status === "resolved";

                      return (
                        <div
                          key={t.id}
                          onClick={() => setSelectedTicket(t)}
                          className={`rm-card p-4 cursor-pointer transition-all ${
                            isSelected
                              ? "border-brand-venice border-2 bg-white shadow-elevated"
                              : "hover:border-brand-venice/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-mono text-xs font-bold text-brand-venice bg-brand-rock/20 px-2 py-0.5 rounded">
                              {t.ticketNumber}
                            </span>
                            <div className="flex items-center gap-1">
                              {isResolved ? (
                                <Badge variant="success" className="text-[9px] uppercase font-bold">
                                  Resolved
                                </Badge>
                              ) : isEscalated ? (
                                <Badge variant="destructive" className="text-[9px] uppercase font-bold">
                                  Supervisor Review
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-[10px]">
                                  {t.status}
                                </Badge>
                              )}
                            </div>
                          </div>

                          <h4 className="font-display text-sm font-bold uppercase text-brand-deep line-clamp-1">
                            {t.title}
                          </h4>

                          <div className="flex items-center justify-between pt-2 text-[11px] text-brand-deep/60">
                            <span>{t.category}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-bold text-brand-venice">
                                {ticketTasks.length} task{ticketTasks.length !== 1 ? "s" : ""}
                              </span>
                              <span className="font-mono font-bold text-emerald-700">
                                {ticketActions.length} action{ticketActions.length !== 1 ? "s" : ""}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Detailed Ticket Deck (7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                  {selectedTicket ? (
                    <div className="space-y-6">
                      {/* Ticket Header & Resolution Gate Controls */}
                      <div className="rm-card p-6 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-brand-venice/10">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-bold text-white bg-brand-venice px-2.5 py-0.5 rounded">
                                {selectedTicket.ticketNumber}
                              </span>
                              <span className="text-xs font-mono text-brand-deep/60">
                                Order #{selectedTicket.orderNumber}
                              </span>
                            </div>
                            <h3 className="font-display text-2xl font-bold uppercase text-brand-deep">
                              {selectedTicket.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            {selectedTicket.status === "resolved" ? (
                              <Badge variant="success" className="text-xs font-bold py-1 px-3">
                                ✓ Fully Resolved
                              </Badge>
                            ) : (data.role === "supervisor" || data.role === "administrator") ? (
                              <Button
                                onClick={() => setResolveModalOpen(true)}
                                size="sm"
                                variant="default"
                                className="gap-2 text-xs font-bold font-display uppercase tracking-wider bg-emerald-700 hover:bg-emerald-800"
                              >
                                <CheckCircle2 className="h-4 w-4" /> Resolve Complaint
                              </Button>
                            ) : null}
                          </div>
                        </div>

                        {/* Resolved Outcome Banner */}
                        {selectedTicket.resolutionStatus === "resolved" && (
                          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1 text-xs">
                            <span className="font-bold flex items-center gap-1.5 text-emerald-800 uppercase tracking-wider">
                              <CheckCircle2 className="h-4 w-4" /> Verified Resolution Outcome
                            </span>
                            <p className="font-medium">{selectedTicket.resolutionOutcome}</p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
                            <span className="text-brand-deep/50 text-[10px] uppercase font-bold block">
                              Customer Issue
                            </span>
                            <p className="text-brand-deep mt-0.5">{selectedTicket.description}</p>
                          </div>

                          <div className="p-3 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
                            <span className="text-brand-deep/50 text-[10px] uppercase font-bold block">
                              Desired Resolution
                            </span>
                            <p className="font-bold text-brand-venice mt-0.5">
                              {selectedTicket.desiredResolution || "Standard Remediation"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* PHASE 4: CONTROLLED BUSINESS ACTIONS & REMEDIATION LIFECYCLE */}
                      <div className="rm-card p-6 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-brand-venice/10">
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-emerald-700" />
                            <h4 className="font-display text-base font-bold uppercase text-brand-deep">
                              Controlled Business Remediations
                            </h4>
                          </div>

                          <Button
                            onClick={() => setProposeModalOpen(true)}
                            size="sm"
                            variant="outline"
                            className="text-xs font-bold uppercase tracking-wider gap-1.5"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-brand-venice" /> Propose Remediation
                          </Button>
                        </div>

                        {data.actions.filter((a: any) => a.ticketId === selectedTicket.id).length === 0 ? (
                          <div className="p-6 text-center bg-brand-cream-surface rounded-xl border border-brand-cream-border text-xs text-brand-deep/60">
                            No business actions proposed yet for this complaint. Click "Propose Remediation" above to evaluate policy limits.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {data.actions
                              .filter((a: any) => a.ticketId === selectedTicket.id)
                              .map((act: any) => {
                                const matchingApproval = data.pendingApprovals.find(
                                  (ap: any) => ap.actionId === act.id
                                );

                                return (
                                  <div
                                    key={act.id}
                                    className="p-4 rounded-xl bg-white border border-brand-venice/15 space-y-3"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="font-mono text-xs font-bold uppercase">
                                          {act.actionType.replace("_", " ")}
                                        </Badge>
                                        <span className="font-bold text-brand-deep text-sm">
                                          {act.currency} ${(act.amount / 100).toFixed(2)}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        <Badge
                                          variant={
                                            act.status === "executed"
                                              ? "success"
                                              : act.status === "pending_approval"
                                              ? "warning"
                                              : "secondary"
                                          }
                                          className="text-[10px] uppercase font-bold"
                                        >
                                          {act.status.replace("_", " ")}
                                        </Badge>
                                        {act.verificationStatus === "verified" && (
                                          <Badge variant="success" className="text-[10px] uppercase font-bold">
                                            ✓ Verified
                                          </Badge>
                                        )}
                                      </div>
                                    </div>

                                    <p className="text-xs text-brand-deep/80">{act.description}</p>

                                    {/* Action Provider References */}
                                    {act.providerReference && (
                                      <div className="p-2 rounded bg-brand-cream-surface border border-brand-cream-border text-[11px] font-mono flex items-center justify-between">
                                        <span className="text-brand-deep/60">Provider Reference:</span>
                                        <span className="font-bold text-brand-venice">{act.providerReference}</span>
                                      </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-brand-venice/10">
                                      {act.status === "pending_approval" && matchingApproval && (
                                        <>
                                          <Button
                                            onClick={() => handleDecideApproval(matchingApproval.id, "approved")}
                                            disabled={actionProcessing === matchingApproval.id}
                                            size="sm"
                                            variant="default"
                                            className="text-xs bg-emerald-700 hover:bg-emerald-800"
                                          >
                                            Authorize Action
                                          </Button>
                                          <Button
                                            onClick={() => handleDecideApproval(matchingApproval.id, "rejected")}
                                            disabled={actionProcessing === matchingApproval.id}
                                            size="sm"
                                            variant="outline"
                                            className="text-xs text-red-700 border-red-300 hover:bg-red-50"
                                          >
                                            Reject
                                          </Button>
                                        </>
                                      )}

                                      {act.status === "approved" && (
                                        <Button
                                          onClick={() => handleExecuteAction(act.id)}
                                          disabled={actionProcessing === act.id}
                                          size="sm"
                                          className="text-xs bg-brand-venice hover:bg-brand-venice-dark gap-1.5"
                                        >
                                          <Check className="h-3.5 w-3.5" /> Execute Remediation
                                        </Button>
                                      )}

                                      {act.status === "executed" && act.verificationStatus !== "verified" && (
                                        <Button
                                          onClick={() => handleVerifyAction(act.id)}
                                          disabled={actionProcessing === act.id}
                                          size="sm"
                                          variant="outline"
                                          className="text-xs text-emerald-800 border-emerald-300 hover:bg-emerald-50 gap-1.5"
                                        >
                                          <ShieldCheck className="h-3.5 w-3.5" /> Verify Outcome
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        )}
                      </div>

                      {/* DISPATCHED TASKS & INGESTED FORMS */}
                      <div className="rm-card p-6 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-brand-venice/10">
                          <h4 className="font-display text-base font-bold uppercase text-brand-deep flex items-center gap-2">
                            <FileCheck2 className="h-4 w-4 text-brand-venice" /> Investigation Tasks & Evidence
                          </h4>
                          <span className="text-xs text-brand-deep/60">
                            {data.tasks.filter((t: any) => t.ticketId === selectedTicket.id).length} Active Tasks
                          </span>
                        </div>

                        {data.tasks.filter((t: any) => t.ticketId === selectedTicket.id).length === 0 ? (
                          <div className="p-6 text-center bg-brand-cream-surface rounded-xl border border-brand-cream-border space-y-2">
                            <p className="text-xs text-brand-deep/70">
                              No investigation tasks dispatched yet.
                            </p>
                            <Button
                              onClick={() => handleDispatchInvestigation(selectedTicket.id)}
                              disabled={dispatchingTicketId === selectedTicket.id}
                              size="sm"
                              className="text-xs font-bold uppercase"
                            >
                              Dispatch Investigation Task
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {data.tasks
                              .filter((t: any) => t.ticketId === selectedTicket.id)
                              .map((task: any) => {
                                const emp = data.employees.find((e: any) => e.id === task.assignedEmployeeId);
                                const taskResponses = data.responses.filter((r: any) => r.taskId === task.id);

                                return (
                                  <div key={task.id} className="p-4 rounded-xl bg-white border border-brand-venice/15 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-white bg-brand-venice px-2 py-0.5 rounded">
                                          {task.id}
                                        </span>
                                        <span className="font-display text-sm font-bold uppercase text-brand-deep">
                                          {task.title}
                                        </span>
                                      </div>

                                      <Badge
                                        variant={task.status === "completed" ? "success" : "warning"}
                                        className="text-[10px] uppercase font-bold"
                                      >
                                        {task.status}
                                      </Badge>
                                    </div>

                                    <p className="text-xs text-brand-deep/75 leading-relaxed bg-brand-cream-surface p-2.5 rounded-lg border border-brand-cream-border">
                                      {task.instructions}
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                                      <div className="flex items-center justify-between p-2 rounded bg-brand-cream/40">
                                        <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Assigned Specialist</span>
                                        <span className="font-bold text-brand-deep">
                                          {emp ? `${emp.fullName} (${emp.designation})` : task.assignedEmployeeId}
                                        </span>
                                      </div>

                                      <div className="flex items-center justify-between p-2 rounded bg-brand-cream/40">
                                        <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Email Notification</span>
                                        <span className="font-mono text-[11px] font-bold text-brand-venice">
                                          {task.emailNotificationStatus.toUpperCase()}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Ingested Form Findings */}
                                    {taskResponses.length > 0 && (
                                      <div className="mt-3 pt-3 border-t border-brand-venice/10 space-y-2">
                                        <span className="font-display text-xs font-bold uppercase text-emerald-800 flex items-center gap-1.5">
                                          <CheckCircle2 className="h-3.5 w-3.5" /> Verified Evidence Recorded
                                        </span>
                                        {taskResponses.map((resp: any) => (
                                          <div key={resp.id} className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
                                            <div className="flex items-center justify-between font-mono text-[10px] text-emerald-900">
                                              <span>Response ID: {resp.responseId}</span>
                                              <span>Attribution: {resp.faultAttribution.toUpperCase()}</span>
                                            </div>
                                            <p className="font-medium text-emerald-950">{resp.findingSummary}</p>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rm-card p-12 text-center text-xs text-brand-deep/60">
                      Select a ticket from the left queue to view details.
                    </div>
                  )}
                </div>
              </div>
              )
            )}

            {/* TAB 2: SUPERVISOR CONTROL CENTER */}
            {activeTab === "supervisor" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-brand-venice/10">
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase text-brand-deep">
                      Supervisor Approval & Decision Center
                    </h3>
                    <p className="text-xs text-brand-deep/70">
                      Authorizes policy exceptions, financial refunds exceeding frontline limits, and high-value replacements.
                    </p>
                  </div>

                  <Badge variant="outline" className="font-mono text-xs">
                    {data.pendingApprovals.length} Pending Authorization
                  </Badge>
                </div>

                {data.pendingApprovals.length === 0 ? (
                  <div className="rm-card p-12 text-center space-y-3">
                    <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                    <h4 className="font-display text-lg font-bold uppercase text-brand-deep">
                      No Approvals Pending
                    </h4>
                    <p className="text-xs text-brand-deep/60 max-w-md mx-auto">
                      All departmental remediation actions are currently within policy thresholds or have been authorized.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {data.pendingApprovals.map((appr: any) => (
                      <div key={appr.id} className="rm-card p-6 space-y-4 border-amber-300 bg-amber-50/30">
                        <div className="flex items-center justify-between gap-2 border-b border-amber-200 pb-3">
                          <span className="font-mono text-xs font-bold text-white bg-brand-venice px-2 py-0.5 rounded">
                            {appr.ticket.ticketNumber}
                          </span>
                          <span className="font-mono font-bold text-base text-amber-900">
                            ${(appr.action.amount / 100).toFixed(2)} USD
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-brand-deep/50 block">Proposed Remediation</span>
                          <h4 className="font-display text-base font-bold uppercase text-brand-deep">
                            {appr.action.description}
                          </h4>
                        </div>

                        <div className="p-3 rounded-lg bg-white border border-amber-200 text-xs text-amber-950 space-y-1">
                          <span className="font-bold text-[10px] uppercase text-amber-800 block">Supervisor Sign-off Trigger</span>
                          <p>{appr.reason}</p>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <Button
                            onClick={() => handleDecideApproval(appr.id, "approved")}
                            disabled={actionProcessing === appr.id}
                            size="sm"
                            className="bg-emerald-700 hover:bg-emerald-800 text-xs font-bold uppercase"
                          >
                            Authorize Action
                          </Button>
                          <Button
                            onClick={() => handleDecideApproval(appr.id, "rejected")}
                            disabled={actionProcessing === appr.id}
                            size="sm"
                            variant="outline"
                            className="text-xs text-red-700 border-red-300 hover:bg-red-50 font-bold uppercase"
                          >
                            Reject Proposal
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: IMMUTABLE AUDIT TRAIL */}
            {activeTab === "audit" && (
              <div className="rm-card p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-brand-venice/10">
                  <h3 className="font-display text-xl font-bold uppercase text-brand-deep flex items-center gap-2">
                    <History className="h-5 w-5 text-brand-venice" /> Server Audit Trail
                  </h3>
                  <span className="text-xs text-brand-deep/60">Immutable Decision & State Ledger</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-brand-venice/15 bg-brand-cream-surface text-[10px] uppercase font-bold text-brand-deep/60">
                        <th className="p-3">Timestamp</th>
                        <th className="p-3">Entity</th>
                        <th className="p-3">Action</th>
                        <th className="p-3">Actor Role</th>
                        <th className="p-3">User ID</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-venice/10">
                      {data.auditLogs.map((log: any) => (
                        <tr key={log.id} className="hover:bg-brand-cream/30">
                          <td className="p-3 font-mono text-[11px] text-brand-deep/60">
                            {formatDate(log.createdAt)}
                          </td>
                          <td className="p-3 font-mono font-bold text-brand-venice uppercase">
                            {log.entityType}
                          </td>
                          <td className="p-3 font-semibold text-brand-deep">
                            {log.action.replace(/_/g, " ")}
                          </td>
                          <td className="p-3">
                            <Badge variant="outline" className="text-[10px] capitalize">
                              {log.userRole || "system"}
                            </Badge>
                          </td>
                          <td className="p-3 font-mono text-[11px] text-brand-deep/50">
                            {log.userId}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* PROPOSE ACTION MODAL */}
        {proposeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/50 backdrop-blur-xs p-4">
            <div className="rm-card max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 bg-white shadow-2xl">
              <div className="flex items-center justify-between pb-2 border-b border-brand-venice/15">
                <h3 className="font-display text-lg font-bold uppercase text-brand-deep">
                  Propose Remediation Action
                </h3>
                <button onClick={() => setProposeModalOpen(false)} className="text-brand-deep/50 hover:text-brand-deep">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleProposeAction} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-brand-deep uppercase text-[10px] mb-1">
                    Remediation Type
                  </label>
                  <select
                    value={newActionType}
                    onChange={(e) => setNewActionType(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-brand-cream-border bg-brand-cream-surface text-brand-deep font-medium"
                  >
                    <option value="full_refund">Full Refund (Original Payment)</option>
                    <option value="partial_refund">Partial Refund</option>
                    <option value="replacement_dispatch">Replacement Item Dispatch</option>
                    <option value="store_credit">Store Credit Courtesy</option>
                    <option value="return_label_generated">Return Shipping Label</option>
                    <option value="policy_override">Policy Override (Mandatory Supervisor)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-brand-deep uppercase text-[10px] mb-1">
                    Remediation Amount (USD $)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newActionAmount}
                    onChange={(e) => setNewActionAmount(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-lg border border-brand-cream-border bg-brand-cream-surface text-brand-deep font-mono font-bold"
                  />
                  <span className="text-[10px] text-brand-deep/50 mt-1 block">
                    Policy ceiling: amounts exceeding $100.00 mandate supervisor authorization.
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-brand-deep uppercase text-[10px] mb-1">
                    Justification & Notes
                  </label>
                  <textarea
                    rows={3}
                    value={newActionDesc}
                    onChange={(e) => setNewActionDesc(e.target.value)}
                    placeholder="Document justification for carrier or operational fault..."
                    className="w-full p-2.5 rounded-lg border border-brand-cream-border bg-brand-cream-surface text-brand-deep"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-brand-venice/10">
                  <Button type="button" variant="outline" size="sm" onClick={() => setProposeModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={actionProcessing === "propose"}
                    size="sm"
                    className="bg-brand-venice text-white font-bold uppercase"
                  >
                    Submit Proposal
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* RESOLVE TICKET MODAL */}
        {resolveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/50 backdrop-blur-xs p-4">
            <div className="rm-card max-w-md w-full p-6 space-y-4 bg-white shadow-2xl">
              <div className="flex items-center justify-between pb-2 border-b border-brand-venice/15">
                <h3 className="font-display text-lg font-bold uppercase text-brand-deep">
                  Final Resolution Gate
                </h3>
                <button onClick={() => setResolveModalOpen(false)} className="text-brand-deep/50 hover:text-brand-deep">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleResolveTicket} className="space-y-4 text-xs">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs">
                  <span className="font-bold block mb-1">Verification Check</span>
                  <p>
                    Ensure all investigation tasks are completed and any proposed business remediations are verified.
                  </p>
                </div>

                <div>
                  <label className="block font-bold text-brand-deep uppercase text-[10px] mb-1">
                    Official Customer Resolution Outcome
                  </label>
                  <textarea
                    rows={3}
                    value={resolutionOutcomeText}
                    onChange={(e) => setResolutionOutcomeText(e.target.value)}
                    placeholder="e.g. Investigation confirmed carrier damage. Replacement order dispatched with tracking and delivered notification."
                    className="w-full p-2.5 rounded-lg border border-brand-cream-border bg-brand-cream-surface text-brand-deep"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-brand-venice/10">
                  <Button type="button" variant="outline" size="sm" onClick={() => setResolveModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={actionProcessing === "resolve"}
                    size="sm"
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase"
                  >
                    Verify & Resolve Complaint
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
