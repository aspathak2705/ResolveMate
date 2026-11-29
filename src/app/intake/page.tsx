"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { VoiceAgent } from "@/components/intake/voice-agent";
import { WrittenIntakeForm, WrittenComplaintData } from "@/components/intake/written-intake-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mic, FileText, Sparkles, ShieldCheck, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function IntakePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<"voice" | "written">("voice");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submissionResult, setSubmissionResult] = React.useState<any | null>(null);

  async function handleTicketSubmit(payload: any, channel: "voice" | "written") {
    setIsSubmitting(true);
    try {
      const idempotencyKey = `intake_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKey,
        },
        body: JSON.stringify({
          ...payload,
          idempotencyKey,
          intakeChannel: channel,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create canonical ticket");
      }

      setSubmissionResult(data);
      // Auto-navigate to portal tracking after 1.5s
      setTimeout(() => {
        router.push(`/portal/${data.ticket.ticketNumber}`);
      }, 1500);
    } catch (err: any) {
      alert(`Submission error: ${err.message}`);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Banner */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-venice/25 bg-white/80 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-venice shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-brand-rock-dark" />
            <span>Phase 2 Customer Intake Engine</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
            File a Customer Complaint
          </h1>

          <p className="text-sm text-brand-deep/75 max-w-xl mx-auto leading-relaxed">
            ResolveMate provides two seamless intake channels. Speak directly with our conversational voice agent or submit a written complaint.
          </p>
        </div>

        {/* Successful Submission Banner */}
        {submissionResult && (
          <div className="rm-card p-6 mb-8 border-emerald-300 bg-emerald-50/80 animate-in zoom-in-95 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-900 font-bold text-base">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              <span>Canonical Ticket Successfully Created: {submissionResult.ticket.ticketNumber}</span>
            </div>
            <p className="text-xs text-emerald-950/80">
              Email delivery status:{" "}
              <strong>{submissionResult.emailDelivery.status.toUpperCase()}</strong> (
              {submissionResult.emailDelivery.message || "Processed by server"}). Redirecting to live tracking...
            </p>
          </div>
        )}

        {/* Intake Channel Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-xl bg-white p-1.5 border border-brand-venice/15 shadow-card">
            <button
              onClick={() => setActiveTab("voice")}
              className={cn(
                "flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all",
                activeTab === "voice"
                  ? "bg-brand-venice text-white shadow-xs"
                  : "text-brand-deep hover:text-brand-venice"
              )}
            >
              <Mic className="h-4 w-4" />
              <span>Voice Agent Intake</span>
              <span className="rounded bg-brand-rock/30 px-1.5 py-0.2 text-[10px] font-bold text-brand-venice">
                ElevenLabs
              </span>
            </button>

            <button
              onClick={() => setActiveTab("written")}
              className={cn(
                "flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all",
                activeTab === "written"
                  ? "bg-brand-venice text-white shadow-xs"
                  : "text-brand-deep hover:text-brand-venice"
              )}
            >
              <FileText className="h-4 w-4" />
              <span>Written Complaint Form</span>
            </button>
          </div>
        </div>

        {/* TAB 1: VOICE INTAKE */}
        {activeTab === "voice" && (
          <VoiceAgent
            onConfirmedSubmit={(data) => handleTicketSubmit(data, "voice")}
            onSwitchToWritten={() => setActiveTab("written")}
          />
        )}

        {/* TAB 2: WRITTEN INTAKE */}
        {activeTab === "written" && (
          <WrittenIntakeForm
            onSubmit={(data) => handleTicketSubmit(data, "written")}
            isSubmitting={isSubmitting}
          />
        )}

        {/* Trust & Guarantee Banner */}
        <div className="mt-12 p-4 rounded-xl bg-brand-cream-surface border border-brand-cream-border flex flex-col sm:flex-row items-center justify-between text-xs text-brand-deep/70 gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
            <span>Guaranteed Canonical Ticket persistence with deduplication & verified email dispatch.</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-[11px] text-brand-venice">
            <Clock className="h-3.5 w-3.5" /> Average SLA Response: 12 Hours
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
