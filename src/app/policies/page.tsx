"use client";

import * as React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SeedPolicy, SeedDepartment } from "@/db/seed-data";
import { FileText, ShieldAlert, CheckCircle2, Lock, Clock, DollarSign, ArrowRight, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function PoliciesPage() {
  const [policies, setPolicies] = React.useState<SeedPolicy[]>([]);
  const [departments, setDepartments] = React.useState<SeedDepartment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isForbidden, setIsForbidden] = React.useState(false);
  const [selectedDept, setSelectedDept] = React.useState("all");

  const fetchPolicies = React.useCallback(async () => {
    setLoading(true);
    setIsForbidden(false);
    try {
      const res = await fetch(`/api/policies${selectedDept !== "all" ? `?departmentId=${selectedDept}` : ""}`);
      const data = await res.json();

      if (res.status === 403) {
        setIsForbidden(true);
        return;
      }

      if (data.success) {
        setPolicies(data.policies);
        setDepartments(data.departments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedDept]);

  React.useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-venice mb-1">
            <span>Governance</span>
            <span>/</span>
            <span>Policy & Concession Rules</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
            Company Policies & SLAs
          </h1>
          <p className="text-sm text-brand-deep/75 mt-1 max-w-2xl font-normal">
            Operational policies governing refund ceilings, mandatory supervisor approval thresholds,
            and department response SLAs across all 7 operational divisions.
          </p>
        </div>

        {/* Access Boundary Warning if viewing as Customer */}
        {isForbidden ? (
          <div className="rm-card p-10 max-w-2xl mx-auto my-12 text-center space-y-4 border-amber-300 bg-amber-50/50">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 mx-auto">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl font-bold uppercase text-brand-deep">
              Access Boundary Enforced (403 Forbidden)
            </h3>
            <p className="text-xs text-brand-deep/70 max-w-md mx-auto leading-relaxed">
              Company operational policies, refund ceilings, and internal approval thresholds are confidential internal intelligence.
              Customer accounts are not authorized to access internal policy rules.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link href="/portal">
                <Button variant="default" size="sm" className="gap-2 text-xs">
                  Return to Customer Portal
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="sm" className="gap-2 text-xs">
                  Sign In with Staff Account
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div>
            {/* Department Filter Tabs */}
            <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedDept("all")}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  selectedDept === "all"
                    ? "bg-brand-venice text-white shadow-xs"
                    : "bg-white border border-brand-cream-border text-brand-deep hover:bg-brand-cream/60"
                }`}
              >
                All Policies ({policies.length})
              </button>
              {departments.map((dept) => (
                <button
                  key={dept.id}
                  onClick={() => setSelectedDept(dept.id)}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                    selectedDept === dept.id
                      ? "bg-brand-venice text-white shadow-xs"
                      : "bg-white border border-brand-cream-border text-brand-deep hover:bg-brand-cream/60"
                  }`}
                >
                  {dept.name}
                </button>
              ))}
            </div>

            {/* Policy Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {policies.map((policy) => {
                const dept = departments.find((d) => d.id === policy.departmentId);
                return (
                  <div
                    key={policy.id}
                    className="rm-card p-6 flex flex-col justify-between hover:border-brand-venice transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-xs font-bold text-brand-venice bg-brand-rock/20 px-2 py-0.5 rounded">
                          {policy.code}
                        </span>
                        <Badge
                          variant={policy.requiresSupervisorApproval ? "warning" : "success"}
                          className="text-[10px]"
                        >
                          {policy.requiresSupervisorApproval ? "Requires Supervisor" : "Pre-Approved"}
                        </Badge>
                      </div>

                      <h3 className="font-display text-lg font-bold uppercase tracking-tight text-brand-deep mb-2">
                        {policy.title}
                      </h3>

                      <p className="text-xs text-brand-deep/75 leading-relaxed mb-4">
                        {policy.content}
                      </p>
                    </div>

                    <div className="space-y-2 pt-4 border-t border-brand-venice/10 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-brand-deep/60 flex items-center gap-1.5 font-medium">
                          <DollarSign className="h-3.5 w-3.5 text-brand-venice" /> Max Concession
                        </span>
                        <span className="font-bold font-mono text-brand-deep">
                          {formatCurrency(policy.maxRefundAmount)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-brand-deep/60 flex items-center gap-1.5 font-medium">
                          <Clock className="h-3.5 w-3.5 text-brand-venice" /> Turnaround SLA
                        </span>
                        <span className="font-bold font-mono text-brand-deep">
                          {policy.slaHours} Hours
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-brand-deep/60 font-medium">Division</span>
                        <span className="font-semibold text-brand-venice">
                          {dept?.name || policy.departmentId}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
