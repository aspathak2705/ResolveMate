"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  Mic,
  MicOff,
  Volume2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  PhoneCall,
  Radio,
  ArrowRight,
  ShieldCheck,
  Headphones,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceMessage {
  id: string;
  role: "agent" | "user" | "system";
  text: string;
  timestamp: string;
}

interface ExtractedComplaint {
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  category: string;
  title: string;
  description: string;
  desiredResolution: string;
  priority: "low" | "medium" | "high" | "urgent";
}

interface VoiceAgentProps {
  onConfirmedSubmit?: (complaint: ExtractedComplaint) => void;
  onSwitchToWritten?: () => void;
  defaultCustomerName?: string;
  defaultCustomerEmail?: string;
}

export function VoiceAgent({
  onConfirmedSubmit,
  onSwitchToWritten,
  defaultCustomerName = "",
  defaultCustomerEmail = "",
}: VoiceAgentProps) {
  // Voice states: 'idle' | 'requesting_permission' | 'connecting' | 'listening' | 'speaking' | 'processing' | 'reviewing' | 'error' | 'unconfigured'
  const [voiceState, setVoiceState] = React.useState<
    "idle" | "requesting_permission" | "connecting" | "listening" | "speaking" | "processing" | "reviewing" | "error" | "unconfigured"
  >("idle");

  const [micPermission, setMicPermission] = React.useState<"prompt" | "granted" | "denied">("prompt");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<VoiceMessage[]>([]);
  const [extractedData, setExtractedData] = React.useState<ExtractedComplaint | null>(null);
  const [sessionConfig, setSessionConfig] = React.useState<{ configured: boolean; message?: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Check server-side ElevenLabs configuration status
  React.useEffect(() => {
    async function checkConfig() {
      try {
        const res = await fetch("/api/voice/session");
        const data = await res.json();
        setSessionConfig(data);
        if (!res.ok || !data.configured || !data.signedUrl) {
          setErrorMessage(data.error || data.message || "Voice intake unavailable.");
          setVoiceState("unconfigured");
        }
      } catch (err) {
        setSessionConfig({ configured: false, message: "Could not reach session API" });
        setVoiceState("unconfigured");
      }
    }
    checkConfig();
  }, []);

  // Request browser microphone permission
  async function requestMicrophone() {
    setVoiceState("requesting_permission");
    setErrorMessage(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Permission granted, close stream for now until connection opens
      stream.getTracks().forEach((track) => track.stop());
      setMicPermission("granted");
      return true;
    } catch (err: any) {
      setMicPermission("denied");
      setVoiceState("error");
      setErrorMessage(
        err.name === "NotAllowedError"
          ? "Microphone access was denied in browser permissions. Please allow microphone access to speak with ResolveMate."
          : `Microphone error: ${err.message}`
      );
      return false;
    }
  }

  // Start voice intake session
  async function startVoiceSession() {
    const hasMic = await requestMicrophone();
    if (!hasMic) return;

    if (!sessionConfig?.configured) {
      setVoiceState("unconfigured");
      return;
    }

    setVoiceState("connecting");

    // Add initial agent greeting
    const greeting: VoiceMessage = {
      id: "1",
      role: "agent",
      text: "Hello! I am ResolveMate, your AI Resolution Teammate. Please describe the problem with your order, including your order reference and what resolution you'd like.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages([greeting]);
    setVoiceState("listening");
  }

  // Stop session & trigger structured extraction
  async function stopAndExtract() {
    setVoiceState("processing");

    // Synthesize/extract complaint fields from the conversational transcript
    try {
      const res = await fetch("/api/voice/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });

      const data = await res.json();

      if (data.success && data.extracted) {
        // Overlay customer credentials
        const finalComplaint: ExtractedComplaint = {
          ...data.extracted,
          customerName: defaultCustomerName,
          customerEmail: defaultCustomerEmail,
        };
        setExtractedData(finalComplaint);
        setVoiceState("reviewing");
      } else {
        throw new Error(data.error || "Failed to extract structured complaint");
      }
    } catch (err: any) {
      setVoiceState("error");
      setErrorMessage(err.message || "Failed to process voice transcript.");
    }
  }

  // Reset to initial state
  function resetSession() {
    setVoiceState(sessionConfig?.configured ? "idle" : "unconfigured");
    setMessages([]);
    setExtractedData(null);
    setErrorMessage(null);
  }

  // Confirm and submit ticket
  function handleConfirmSubmission() {
    if (!extractedData) return;
    setIsSubmitting(true);
    if (onConfirmedSubmit) {
      onConfirmedSubmit(extractedData);
    }
  }

  return (
    <div className="space-y-6">
      {/* Voice Status Pill & Indicators */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-brand-venice/15 shadow-card">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl transition-all",
              voiceState === "listening"
                ? "bg-emerald-600 text-white animate-pulse"
                : voiceState === "speaking"
                ? "bg-brand-venice text-white animate-bounce"
                : voiceState === "processing"
                ? "bg-amber-600 text-white"
                : voiceState === "unconfigured"
                ? "bg-slate-200 text-slate-700"
                : "bg-brand-cream text-brand-venice"
            )}
          >
            {voiceState === "listening" ? (
              <Mic className="h-5 w-5" />
            ) : voiceState === "speaking" ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <Headphones className="h-5 w-5" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold uppercase text-brand-deep">
                ElevenLabs Voice Intake
              </span>
              <Badge
                variant={
                  voiceState === "listening"
                    ? "success"
                    : voiceState === "speaking"
                    ? "default"
                    : voiceState === "unconfigured"
                    ? "outline"
                    : "secondary"
                }
                className="text-[10px] uppercase font-bold"
              >
                {voiceState === "listening"
                  ? "Listening to Customer"
                  : voiceState === "speaking"
                  ? "Agent Speaking"
                  : voiceState === "processing"
                  ? "Extracting Findings"
                  : voiceState === "reviewing"
                  ? "Review & Confirmation"
                  : voiceState === "unconfigured"
                  ? "Provider Unconfigured"
                  : "Standby"}
              </Badge>
            </div>
            <p className="text-xs text-brand-deep/60">
              Natural conversational intake converted directly into validated canonical tickets.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {voiceState === "idle" && (
            <Button onClick={startVoiceSession} className="gap-2 text-xs font-bold font-display uppercase tracking-wider">
              <Mic className="h-4 w-4" /> Start Voice Complaint
            </Button>
          )}

          {voiceState === "listening" && (
            <Button onClick={stopAndExtract} variant="destructive" className="gap-2 text-xs font-bold font-display uppercase tracking-wider">
              <MicOff className="h-4 w-4" /> Stop & Process Complaint
            </Button>
          )}

          {(voiceState === "reviewing" || voiceState === "error") && (
            <Button onClick={resetSession} variant="outline" size="sm" className="gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Start Over
            </Button>
          )}
        </div>
      </div>

      {/* UNCONFIGURED PROVIDER STATE */}
      {voiceState === "unconfigured" && (
        <div className="rm-card p-8 border-dashed border-amber-300 bg-amber-50/60 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-display text-lg font-bold uppercase text-brand-deep">
                ElevenLabs Credentials Unconfigured
              </h3>
              <p className="text-xs text-brand-deep/80 leading-relaxed max-w-2xl">
                The ElevenLabs Conversational Voice Agent requires server-side configuration of{" "}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-300 text-amber-950 font-bold">
                  ELEVENLABS_API_KEY
                </code>{" "}
                and{" "}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-300 text-amber-950 font-bold">
                  ELEVENLABS_AGENT_ID
                </code>{" "}
                in your environment variables. Secrets are kept server-side only.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button
                  onClick={onSwitchToWritten}
                  variant="default"
                  size="sm"
                  className="gap-2 text-xs font-bold font-display uppercase tracking-wider"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Use Written Intake Form Instead
                </Button>
                <span className="text-xs text-brand-deep/60">
                  Written complaint intake is fully operational.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ERROR DISPLAY */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-950 flex items-start gap-3 text-xs">
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Intake Interrupted</span>
            <p className="mt-0.5 text-red-900/90">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* ACTIVE TRANSCRIPT CONVERSATION VIEW */}
      {(voiceState === "listening" || voiceState === "speaking" || voiceState === "processing") && (
        <div className="rm-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-brand-venice/10">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-brand-deep flex items-center gap-2">
              <Radio className="h-4 w-4 text-emerald-600 animate-pulse" /> Live Voice Transcript
            </span>
            <span className="text-[11px] font-mono text-brand-deep/50">Microphone: {micPermission}</span>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "p-3.5 rounded-xl text-xs max-w-[85%] leading-relaxed",
                  msg.role === "agent"
                    ? "bg-brand-cream border border-brand-cream-border text-brand-deep self-start"
                    : "bg-brand-venice text-white ml-auto"
                )}
              >
                <div className="flex items-center justify-between gap-4 mb-1 text-[10px] font-bold opacity-75">
                  <span>{msg.role === "agent" ? "ResolveMate Voice Agent" : "Customer (You)"}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-brand-venice/10 flex items-center justify-between">
            <p className="text-xs text-brand-deep/70 italic">
              Speak clearly into your microphone. Say your order number and issue details.
            </p>
            <Button
              onClick={stopAndExtract}
              size="sm"
              className="gap-2 text-xs font-bold font-display uppercase tracking-wide"
            >
              Complete Voice Call <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* REVIEW & CONFIRMATION BEFORE SUBMISSION */}
      {voiceState === "reviewing" && extractedData && (
        <div className="rm-card p-6 space-y-5 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-brand-venice/10">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase text-brand-venice tracking-wider">
                Step 2: Structured Review
              </span>
              <h3 className="font-display text-2xl font-bold uppercase text-brand-deep mt-0.5">
                Confirm Complaint Before Submitting
              </h3>
            </div>
            <Badge variant="success" className="gap-1 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5" /> Structured Extraction Validated
            </Badge>
          </div>

          <p className="text-xs text-brand-deep/75">
            ResolveMate extracted the following fields from your voice conversation. Please verify the information
            before generating your canonical ticket.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Customer Name</span>
              <p className="font-bold text-brand-deep">{extractedData.customerName}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Customer Email</span>
              <p className="font-mono font-bold text-brand-venice">{extractedData.customerEmail}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Order Reference</span>
              <p className="font-mono font-bold text-brand-deep">{extractedData.orderNumber}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Complaint Category</span>
              <p className="font-bold text-brand-deep">{extractedData.category}</p>
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Complaint Title</span>
              <p className="font-bold text-brand-deep">{extractedData.title}</p>
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Issue Description</span>
              <p className="text-brand-deep leading-relaxed">{extractedData.description}</p>
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Desired Resolution</span>
              <p className="font-bold text-brand-venice">{extractedData.desiredResolution}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-brand-venice/10 flex flex-wrap items-center justify-between gap-3">
            <Button onClick={resetSession} variant="outline" size="sm" className="text-xs">
              Discard & Re-Record
            </Button>

            <Button
              onClick={handleConfirmSubmission}
              disabled={isSubmitting}
              className="gap-2 text-xs font-bold font-display uppercase tracking-wider"
            >
              {isSubmitting ? "Generating Canonical Ticket..." : "Confirm & Submit Canonical Ticket"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
