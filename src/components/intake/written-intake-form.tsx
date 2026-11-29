"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  FileText,
  AlertCircle,
  CheckCircle2,
  Paperclip,
  ArrowRight,
  ShieldCheck,
  Send,
} from "lucide-react";

export interface WrittenComplaintData {
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  title: string;
  description: string;
  desiredResolution: string;
  attachmentNote?: string;
}

interface WrittenIntakeFormProps {
  onSubmit: (data: WrittenComplaintData) => void;
  isSubmitting?: boolean;
  defaultName?: string;
  defaultEmail?: string;
}

export function WrittenIntakeForm({
  onSubmit,
  isSubmitting = false,
  defaultName = "Sarah Jenkins",
  defaultEmail = "sarah.jenkins@acmecorp.com",
}: WrittenIntakeFormProps) {
  const [formData, setFormData] = React.useState<WrittenComplaintData>({
    customerName: defaultName,
    customerEmail: defaultEmail,
    orderNumber: "ORD-2026-8941",
    category: "Damaged Item",
    priority: "high",
    title: "Damaged packaging with shattered glass item inside",
    description:
      "Package arrived with punctured outer box and ruptured bubble wrap seal. Inside crystal vase was shattered upon opening. Requesting expedited replacement or immediate refund.",
    desiredResolution: "Immediate Replacement Dispatch",
    attachmentNote: "IMG_9281_damaged_box.jpg (Uploaded)",
  });

  const [step, setStep] = React.useState<"fill" | "confirm">("fill");
  const [error, setError] = React.useState<string | null>(null);

  function handleProceedToConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.customerName.trim() || !formData.customerEmail.trim()) {
      setError("Customer name and valid work/personal email are required.");
      return;
    }
    if (!formData.orderNumber.trim()) {
      setError("Order reference number is required.");
      return;
    }
    if (formData.description.trim().length < 10) {
      setError("Please describe the issue in at least 10 characters.");
      return;
    }
    setError(null);
    setStep("confirm");
  }

  function handleFinalSubmit() {
    onSubmit(formData);
  }

  return (
    <div className="rm-card p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-brand-venice/10">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase text-brand-venice tracking-wider">
            Written Intake Channel
          </span>
          <h2 className="font-display text-2xl font-bold uppercase text-brand-deep mt-0.5">
            {step === "fill" ? "Submit Customer Complaint" : "Review & Confirm Submission"}
          </h2>
        </div>
        <Badge variant={step === "confirm" ? "success" : "outline"} className="text-xs">
          {step === "fill" ? "Step 1: Intake Details" : "Step 2: Customer Confirmation"}
        </Badge>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: FORM INPUT */}
      {step === "fill" ? (
        <form onSubmit={handleProceedToConfirm} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                Your Full Name *
              </label>
              <Input
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                required
                placeholder="e.g. Sarah Jenkins"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                Contact Email Address *
              </label>
              <Input
                type="email"
                value={formData.customerEmail}
                onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                required
                placeholder="e.g. sarah.jenkins@acmecorp.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                Order Reference Number *
              </label>
              <Input
                value={formData.orderNumber}
                onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                required
                placeholder="e.g. ORD-2026-8941"
                className="font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                Complaint Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="h-10 w-full rounded-lg border border-brand-cream-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep focus:outline-none focus:ring-2 focus:ring-brand-venice"
              >
                <option value="Damaged Item">Damaged Item</option>
                <option value="Late Delivery">Late Delivery</option>
                <option value="Missing Component">Missing Component</option>
                <option value="Billing Issue">Billing Issue</option>
                <option value="Incorrect Product">Incorrect Product</option>
                <option value="Quality Defect">Quality Defect</option>
                <option value="General Complaint">General Complaint</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                Urgency Level
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    priority: e.target.value as "low" | "medium" | "high" | "urgent",
                  })
                }
                className="h-10 w-full rounded-lg border border-brand-cream-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep focus:outline-none focus:ring-2 focus:ring-brand-venice"
              >
                <option value="low">Low (Standard SLA)</option>
                <option value="medium">Medium (Normal)</option>
                <option value="high">High (Priority)</option>
                <option value="urgent">Urgent (Critical Escalation)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
              Complaint Subject / Summary *
            </label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="Brief headline of the issue..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
              Detailed Description of Problem *
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              className="w-full rounded-lg border border-brand-cream-border bg-white p-3 text-xs text-brand-deep focus:outline-none focus:ring-2 focus:ring-brand-venice leading-relaxed"
              placeholder="Explain exactly what happened, when the delivery was received, packaging condition, etc."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1">
                Desired Resolution *
              </label>
              <select
                value={formData.desiredResolution}
                onChange={(e) => setFormData({ ...formData, desiredResolution: e.target.value })}
                className="h-10 w-full rounded-lg border border-brand-cream-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep focus:outline-none focus:ring-2 focus:ring-brand-venice"
              >
                <option value="Immediate Replacement Dispatch">Immediate Replacement Dispatch</option>
                <option value="Full Refund to Original Payment Method">Full Refund to Original Payment Method</option>
                <option value="Store Credit with Courtesy Bonus">Store Credit with Courtesy Bonus</option>
                <option value="Return Shipping Label & Inspection">Return Shipping Label & Inspection</option>
                <option value="Supervisor Review & Custom Resolution">Supervisor Review & Custom Resolution</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-deep mb-1 flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5 text-brand-venice" /> Evidence Reference (Optional)
              </label>
              <Input
                value={formData.attachmentNote || ""}
                onChange={(e) => setFormData({ ...formData, attachmentNote: e.target.value })}
                placeholder="e.g. photos of damage, carrier delivery photo reference..."
              />
            </div>
          </div>

          <div className="pt-4 border-t border-brand-venice/10 flex justify-end">
            <Button type="submit" size="lg" className="gap-2 text-xs font-bold font-display uppercase tracking-wider">
              Review & Confirm Complaint <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      ) : (
        /* STEP 2: CONFIRMATION VIEW */
        <div className="space-y-5 animate-in fade-in">
          <p className="text-xs text-brand-deep/70">
            Please verify all details. Once confirmed, a canonical ticket will be registered in the authoritative database,
            a genuine confirmation email will be delivered via Resend, and autonomous investigation will begin.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Customer Name</span>
              <p className="font-bold text-brand-deep">{formData.customerName}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Email Address</span>
              <p className="font-mono font-bold text-brand-venice">{formData.customerEmail}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Order Number</span>
              <p className="font-mono font-bold text-brand-deep">{formData.orderNumber}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Category & Priority</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-brand-deep">{formData.category}</span>
                <Badge variant={formData.priority === "urgent" ? "destructive" : "secondary"} className="text-[10px]">
                  {formData.priority.toUpperCase()}
                </Badge>
              </div>
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Subject</span>
              <p className="font-bold text-brand-deep">{formData.title}</p>
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Description</span>
              <p className="text-brand-deep leading-relaxed">{formData.description}</p>
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
              <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Desired Resolution</span>
              <p className="font-bold text-brand-venice">{formData.desiredResolution}</p>
            </div>

            {formData.attachmentNote && (
              <div className="sm:col-span-2 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border space-y-1">
                <span className="text-brand-deep/50 text-[10px] uppercase font-bold">Attached Evidence</span>
                <p className="font-mono text-xs text-brand-deep">{formData.attachmentNote}</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-brand-venice/10 flex flex-wrap items-center justify-between gap-3">
            <Button onClick={() => setStep("fill")} variant="outline" size="sm" className="text-xs">
              ← Edit Details
            </Button>

            <Button
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="gap-2 text-xs font-bold font-display uppercase tracking-wider"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? "Persisting Canonical Ticket..." : "Submit Canonical Complaint"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
