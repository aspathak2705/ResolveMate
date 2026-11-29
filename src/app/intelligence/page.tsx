import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SEED_DEPARTMENTS, SEED_POLICIES } from "@/db/seed-data";
import {
  Compass,
  Clock,
  Users,
  ShieldCheck,
  FileCheck2,
  ArrowRight,
  Package,
  Truck,
  Headphones,
  Warehouse,
  CreditCard,
  ShoppingCart,
  HeartHandshake,
  Lock,
} from "lucide-react";

const DEPT_ICONS: Record<string, any> = {
  PKQ: Package,
  SHL: Truck,
  CSM: Headphones,
  INW: Warehouse,
  FNP: CreditCard,
  SOM: ShoppingCart,
  MCX: HeartHandshake,
};

export default function IntelligencePage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-venice mb-1">
            <span>Enterprise Knowledge</span>
            <span>/</span>
            <span>Company Intelligence</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
            Company Intelligence & Operations
          </h1>
          <p className="text-sm text-brand-deep/75 mt-1 max-w-2xl font-normal">
            Operational topology of ResolveMate across all 7 corporate divisions. These metrics, SLAs, and approval boundaries
            inform the autonomous investigation routing and action engines.
          </p>
        </div>

        {/* 7 Operational Divisions Detailed Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {SEED_DEPARTMENTS.map((dept) => {
            const Icon = DEPT_ICONS[dept.code] || Compass;
            const deptPolicies = SEED_POLICIES.filter((p) => p.departmentId === dept.id);

            return (
              <div
                key={dept.id}
                className="rm-card p-6 flex flex-col justify-between group hover:border-brand-venice transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-brand-venice text-white">
                        <Icon className="h-5 w-5 text-brand-cream" />
                      </div>
                      <div>
                        <span className="font-mono text-xs font-bold text-brand-venice bg-brand-rock/20 px-2 py-0.5 rounded">
                          {dept.code}
                        </span>
                        <h3 className="font-display text-lg font-bold uppercase tracking-tight text-brand-deep mt-0.5 group-hover:text-brand-venice transition-colors">
                          {dept.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-brand-deep/70 leading-relaxed mb-4">
                    {dept.description}
                  </p>

                  <div className="space-y-2 pt-3 border-t border-brand-venice/10 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-brand-deep/60 flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-brand-venice" /> Resolution SLA
                      </span>
                      <span className="font-bold text-brand-deep font-mono">
                        {dept.slaHours} Hours
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-brand-deep/60 flex items-center gap-1.5 font-medium">
                        <Users className="h-3.5 w-3.5 text-brand-venice" /> Roster Headcount
                      </span>
                      <span className="font-bold text-brand-venice font-mono">
                        32 Teammates
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-brand-deep/60 flex items-center gap-1.5 font-medium">
                        <FileCheck2 className="h-3.5 w-3.5 text-brand-venice" /> Active Policies
                      </span>
                      <span className="font-bold text-brand-deep font-mono">
                        {deptPolicies.length} Defined
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-brand-venice/5">
                  <Link
                    href={`/directory?departmentId=${dept.id}`}
                    className="flex items-center justify-between text-xs font-bold text-brand-venice hover:text-brand-venice-dark group-hover:translate-x-0.5 transition-all"
                  >
                    <span>View Division Roster</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Operating Principles & Governance Rules */}
        <div className="rm-card p-8 mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                Company Guardrails
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-brand-deep mt-1">
                Policy Governance & Approval Rules
              </h2>
            </div>
            <Link href="/policies">
              <Button variant="default" size="sm" className="gap-1.5 text-xs">
                Inspect All Company Policies <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed">
            <div className="p-5 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
              <div className="flex items-center gap-2 mb-2 font-display text-sm font-bold uppercase text-brand-deep">
                <ShieldCheck className="h-4 w-4 text-emerald-700" /> Pre-Authorized Actions
              </div>
              <p className="text-brand-deep/75">
                Resolution actions within policy thresholds (e.g., replacement items up to $250 in Packing & Quality, lost-in-transit claims up to $300 in Logistics) are pre-authorized for autonomous execution without supervisor delay.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
              <div className="flex items-center gap-2 mb-2 font-display text-sm font-bold uppercase text-brand-deep">
                <Lock className="h-4 w-4 text-brand-venice" /> Supervisor Intervention
              </div>
              <p className="text-brand-deep/75">
                Concessions exceeding standard limits (up to $1,500), lot defect quarantines, or policy exceptions generate synchronous supervisor intervention requests with audit tracking.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
              <div className="flex items-center gap-2 mb-2 font-display text-sm font-bold uppercase text-brand-deep">
                <Clock className="h-4 w-4 text-brand-rock-dark" /> Strict SLA Enforcement
              </div>
              <p className="text-brand-deep/75">
                Each division operates under bound SLA timers (from 4 hours for customer appeasement to 24 hours for bank chargeback representation). Overdue tasks escalate automatically.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
