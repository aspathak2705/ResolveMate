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
} from "lucide-react";
import { formatDate, formatShortDate } from "@/lib/utils";

export default function InvestigationWorkspacePage() {
  const [data, setData] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isForbidden, setIsForbidden] = React.useState(false);
  const [dispatchingTicketId, setDispatchingTicketId] = React.useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = React.useState<any | null>(null);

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

  async function elevateToEmployee() {
    await fetch("/api/auth/switch-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "employee" }),
    });
    window.location.reload();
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
              <span>AI Investigation Workspace</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
              Company Investigation Hub
            </h1>
            <p className="text-sm text-brand-deep/75 mt-1 max-w-2xl font-normal">
              Internal cross-departmental investigation engine. Coordinates employee tasks, internal email alerts,
              real Google Forms response ingestion, and supervisor escalations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchWorkspace}
              className="gap-1.5 text-xs bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Refresh Board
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
              Customer accounts cannot access internal task routing, employee email dispatches, confidential evidence, or supervisor escalation states.
            </p>
            <div className="pt-2">
              <Button onClick={elevateToEmployee} variant="default" size="sm" className="gap-2 text-xs">
                <ShieldCheck className="h-4 w-4" /> Elevate to Employee Role to Inspect
              </Button>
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
            {/* Operational Summary Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Total Tickets</span>
                <p className="font-display text-2xl font-bold text-brand-deep">{data.stats.totalTickets}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Investigating</span>
                <p className="font-display text-2xl font-bold text-brand-venice">{data.stats.inInvestigation}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Pending Tasks</span>
                <p className="font-display text-2xl font-bold text-amber-700">{data.stats.tasksPending}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Completed Tasks</span>
                <p className="font-display text-2xl font-bold text-emerald-700">{data.stats.tasksCompleted}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Supervisor Escalations</span>
                <p className="font-display text-2xl font-bold text-red-700">{data.stats.escalatedToSupervisor}</p>
              </div>

              <div className="rm-card p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-brand-deep/50">Action Ready</span>
                <p className="font-display text-2xl font-bold text-brand-rock-dark">{data.stats.readyForAction}</p>
              </div>
            </div>

            {/* TWO-COLUMN WORKSPACE: Ticket Queue & Active Investigation View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Ticket Queue (4 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-brand-deep">
                    Canonical Ticket Queue ({data.tickets.length})
                  </h3>
                  <span className="text-[11px] text-brand-deep/50 font-mono">Select to inspect</span>
                </div>

                <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
                  {data.tickets.map((t: any) => {
                    const isSelected = selectedTicket?.id === t.id;
                    const ticketTasks = data.tasks.filter((tsk: any) => tsk.ticketId === t.id);
                    const isEscalated = t.investigationStatus === "escalated_to_supervisor";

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
                            {isEscalated && (
                              <Badge variant="destructive" className="text-[9px] uppercase font-bold">
                                Supervisor
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-[10px]">
                              {t.status}
                            </Badge>
                          </div>
                        </div>

                        <h4 className="font-display text-sm font-bold uppercase text-brand-deep line-clamp-1">
                          {t.title}
                        </h4>

                        <div className="flex items-center justify-between pt-2 text-[11px] text-brand-deep/60">
                          <span>{t.category}</span>
                          <span className="font-mono font-bold text-brand-venice">
                            {ticketTasks.length} task{ticketTasks.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Detailed Investigation Deck (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {selectedTicket ? (
                  <div className="space-y-6">
                    {/* Active Ticket Banner */}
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

                        {/* Dispatch Button if No Tasks or Status is submitted */}
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => handleDispatchInvestigation(selectedTicket.id)}
                            disabled={dispatchingTicketId === selectedTicket.id}
                            size="sm"
                            className="gap-2 text-xs font-bold font-display uppercase tracking-wider"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            {dispatchingTicketId === selectedTicket.id
                              ? "Analyzing & Routing..."
                              : "Generate AI Plan & Route Task"}
                          </Button>
                        </div>
                      </div>

                      {/* Escalation Warning */}
                      {selectedTicket.investigationStatus === "escalated_to_supervisor" && (
                        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-950 flex items-start gap-2.5 text-xs">
                          <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">Supervisor Review Mandated</span>
                            <p className="mt-0.5 text-red-900/80">
                              {selectedTicket.escalationReason || "Policy exception limit triggered. Awaiting supervisor sign-off."}
                            </p>
                          </div>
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
                            Customer Desired Resolution
                          </span>
                          <p className="font-bold text-brand-venice mt-0.5">
                            {selectedTicket.desiredResolution || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* AI RESOLUTION PLAN */}
                    {selectedTicket.investigationPlan && (
                      <div className="rm-card p-6 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-brand-venice/10">
                          <h4 className="font-display text-base font-bold uppercase text-brand-deep flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-brand-venice" /> Structured AI Investigation Plan
                          </h4>
                          <Badge variant="secondary" className="text-[10px]">
                            Confidence: {selectedTicket.investigationPlan.confidenceScore}%
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-lg bg-white border border-brand-venice/10">
                            <span className="font-bold text-brand-deep uppercase text-[10px] block mb-1">
                              Confirmed Facts
                            </span>
                            <ul className="space-y-1">
                              {selectedTicket.investigationPlan.confirmedFacts.map((fact: string, i: number) => (
                                <li key={i} className="flex items-start gap-1.5 text-brand-deep/80">
                                  <span className="text-emerald-600 font-bold">✓</span>
                                  <span>{fact}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 rounded-lg bg-white border border-brand-venice/10">
                            <span className="font-bold text-brand-deep uppercase text-[10px] block mb-1">
                              Unknown Information to Audit
                            </span>
                            <ul className="space-y-1">
                              {selectedTicket.investigationPlan.unknownInformation.map((u: string, i: number) => (
                                <li key={i} className="flex items-start gap-1.5 text-brand-deep/80">
                                  <span className="text-amber-600 font-bold">?</span>
                                  <span>{u}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-brand-cream border border-brand-cream-border text-xs">
                          <span className="font-bold text-brand-deep uppercase text-[10px] block">
                            Matched Policy Guardrail
                          </span>
                          <p className="font-semibold text-brand-venice mt-0.5">
                            {selectedTicket.investigationPlan.relevantPolicy.code}:{" "}
                            {selectedTicket.investigationPlan.relevantPolicy.title} (Max Refund: $
                            {selectedTicket.investigationPlan.relevantPolicy.maxRefundAmount})
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ASSIGNED INVESTIGATION TASKS */}
                    <div className="rm-card p-6 space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-brand-venice/10">
                        <h4 className="font-display text-base font-bold uppercase text-brand-deep flex items-center gap-2">
                          <FileCheck2 className="h-4 w-4 text-brand-venice" /> Dispatched Tasks & Evidence
                        </h4>
                        <span className="text-xs text-brand-deep/60">
                          {data.tasks.filter((t: any) => t.ticketId === selectedTicket.id).length} Active Tasks
                        </span>
                      </div>

                      {data.tasks.filter((t: any) => t.ticketId === selectedTicket.id).length === 0 ? (
                        <div className="p-8 text-center bg-brand-cream-surface rounded-xl border border-brand-cream-border space-y-2">
                          <p className="text-xs text-brand-deep/70">
                            No investigation tasks dispatched yet for this canonical ticket.
                          </p>
                          <Button
                            onClick={() => handleDispatchInvestigation(selectedTicket.id)}
                            disabled={dispatchingTicketId === selectedTicket.id}
                            size="sm"
                            className="text-xs font-bold uppercase"
                          >
                            Dispatch First Task
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {data.tasks
                            .filter((t: any) => t.ticketId === selectedTicket.id)
                            .map((task: any) => {
                              const emp = data.employees.find((e: any) => e.id === task.assignedEmployeeId);
                              const dept = data.departments.find((d: any) => d.id === task.departmentId);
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

                                  {/* Real Google Form Responses for this task */}
                                  {taskResponses.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-brand-venice/10 space-y-2">
                                      <span className="font-display text-xs font-bold uppercase text-emerald-800 flex items-center gap-1.5">
                                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified Form Submission Ingested
                                      </span>
                                      {taskResponses.map((resp: any) => (
                                        <div key={resp.id} className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
                                          <div className="flex items-center justify-between font-mono text-[10px] text-emerald-900">
                                            <span>Response ID: {resp.responseId}</span>
                                            <span>Attribution: {resp.faultAttribution.toUpperCase()}</span>
                                          </div>
                                          <p className="font-medium text-emerald-950">{resp.findingSummary}</p>
                                          {resp.recommendedAction && (
                                            <p className="text-[11px] text-emerald-900/80">
                                              <strong>Action:</strong> {resp.recommendedAction}
                                            </p>
                                          )}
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
                    Select a ticket from the left queue to view its canonical investigation deck.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
