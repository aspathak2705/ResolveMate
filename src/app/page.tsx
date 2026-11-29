import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Users,
  Compass,
  FileCheck2,
  Lock,
  Workflow,
  CheckCircle2,
  Database,
  Building2,
  Headphones,
  Search,
  CheckCircle,
} from "lucide-react";
import { SEED_DEPARTMENTS } from "@/db/seed-data";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-14 pb-20 md:pt-24 md:pb-32 border-b border-brand-venice/15">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#16587b0a_1px,transparent_1px),linear-gradient(to_bottom,#16587b0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-venice/30 bg-white/90 px-4 py-1.5 shadow-xs">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-display text-xs font-bold uppercase tracking-wider text-brand-venice">
                  Autonomous Resolution Platform • Enterprise Ready
                </span>
              </div>

              {/* Major Display Heading */}
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold uppercase tracking-tight text-brand-deep leading-[0.95]">
                The AI Resolution Teammate for{" "}
                <span className="text-brand-venice underline decoration-brand-rock/60 decoration-wavy decoration-2">
                  Enterprise Complaints
                </span>
              </h1>

              {/* Editorial Serif Brand Statement */}
              <p className="font-editorial-serif text-xl sm:text-2xl text-brand-deep/85 italic max-w-3xl leading-relaxed">
                “It receives complaints, investigates them, coordinates employees across departments,
                collects structured findings, recommends permitted actions, verifies outcomes, and keeps customers informed.”
              </p>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-brand-deep/70 max-w-2xl leading-relaxed font-normal">
                Coordinate complex cross-department investigations, enforce strict policy thresholds,
                and resolve customer disputes with full auditability and speed.
              </p>

              {/* Primary Call to Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                <Link href="/intake">
                  <Button size="lg" className="h-12 px-7 text-sm font-bold gap-2">
                    <Sparkles className="h-4 w-4" />
                    File a Complaint
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>

                <Link href="/portal">
                  <Button variant="secondary" size="lg" className="h-12 px-7 text-sm font-bold gap-2">
                    <Search className="h-4 w-4" />
                    Track Resolution
                  </Button>
                </Link>

                <Link href="/login">
                  <Button variant="outline" size="lg" className="h-12 px-6 text-sm font-bold gap-2">
                    <Lock className="h-4 w-4" />
                    Enterprise Sign In
                  </Button>
                </Link>
              </div>
            </div>

            {/* VISUAL WORKFLOW: The 5-Step Resolution Pipeline */}
            <div className="mt-20 pt-12 border-t border-brand-venice/10">
              <div className="text-center mb-10">
                <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                  Autonomous Operational Architecture
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-brand-deep mt-1">
                  How ResolveMate Operates
                </h3>
                <p className="text-xs text-brand-deep/70 mt-1 max-w-lg mx-auto">
                  A closed-loop system connecting customers, AI investigation agents, employee specialists, and supervisors.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  {
                    step: "01",
                    title: "Omnichannel Intake",
                    desc: "Receives voice calls or digital submissions with instant sentiment analysis, severity scoring, and canonical ticket issuance.",
                    tag: "Intake",
                  },
                  {
                    step: "02",
                    title: "AI Investigation Routing",
                    desc: "Autonomously routes targeted questions to designated specialists across 7 operational divisions based on verified skills.",
                    tag: "Coordination",
                  },
                  {
                    step: "03",
                    title: "Structured Evidence",
                    desc: "Gathers verifiable employee findings, barcode logs, photos, and WMS bin audits via structured workflows.",
                    tag: "Evidence",
                  },
                  {
                    step: "04",
                    title: "Supervisor Oversight",
                    desc: "Enforces policy guardrails, max refund thresholds, and escalates exceptions to human supervisors for approval.",
                    tag: "Governance",
                  },
                  {
                    step: "05",
                    title: "Controlled Resolution",
                    desc: "Executes verified remediation (replacement, refund, return label), verifies success, and keeps customers synchronized in real time.",
                    tag: "Remediation",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="rm-card p-5 relative flex flex-col justify-between group hover:border-brand-venice/40"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-display text-2xl font-extrabold text-brand-rock-dark">
                          {item.step}
                        </span>
                        <span className="text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded bg-brand-cream border border-brand-cream-border text-brand-venice">
                          {item.tag}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-bold uppercase text-brand-deep mb-1 group-hover:text-brand-venice transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs text-brand-deep/70 leading-relaxed font-normal">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7 OPERATIONAL DIVISIONS */}
        <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                Enterprise Coverage
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-brand-deep mt-1">
                7 Operational Divisions • Specialized Resolution
              </h2>
              <p className="text-sm text-brand-deep/70 max-w-2xl mt-1">
                Every department features hierarchical skill sets, structured SLAs, and dedicated resolution capabilities.
              </p>
            </div>

            <Link href="/login">
              <Button variant="default" size="sm" className="gap-1.5 text-xs">
                Access Directory <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {SEED_DEPARTMENTS.map((dept) => (
              <div
                key={dept.id}
                className="rm-card p-6 flex flex-col justify-between group hover:border-brand-venice/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-white bg-brand-venice px-2 py-0.5 rounded">
                      {dept.code}
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      SLA: {dept.slaHours}h
                    </Badge>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-brand-deep group-hover:text-brand-venice transition-colors">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-brand-deep/70 mt-2 leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-brand-venice/10 flex items-center justify-between text-xs">
                  <span className="font-semibold text-brand-deep/60">Coverage</span>
                  <span className="font-bold font-mono text-brand-venice">Dedicated Specialists</span>
                </div>
              </div>
            ))}

            {/* Summary Block */}
            <div className="rm-card-cream p-6 flex flex-col justify-between border-dashed border-brand-venice/30">
              <div>
                <span className="font-mono text-xs font-bold text-brand-venice bg-brand-rock/30 px-2 py-0.5 rounded">
                  ENTERPRISE
                </span>
                <h3 className="font-display text-xl font-bold uppercase tracking-tight text-brand-deep mt-3">
                  Autonomous Cross-Team Routing
                </h3>
                <p className="text-xs text-brand-deep/70 mt-2 leading-relaxed">
                  Real-time workload distribution matches investigations with available teammates based on specialized skills and shift status.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-brand-cream-border">
                <Link href="/intake" className="text-xs font-bold text-brand-venice hover:underline flex items-center gap-1">
                  Start Resolution Workflow →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECURITY & GOVERNANCE */}
        <section className="py-16 bg-white border-y border-brand-venice/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                Security & Compliance
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-brand-deep mt-1">
                Enterprise Trust & Data Boundaries
              </h2>
              <p className="text-sm text-brand-deep/75 mt-2 leading-relaxed">
                ResolveMate protects customer privacy and internal data integrity through rigorous server-side authorization boundaries.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-brand-cream-surface border border-brand-cream-border flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-500/20">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold uppercase text-brand-deep mb-2">
                    Customer Privacy Isolation
                  </h3>
                  <p className="text-xs text-brand-deep/70 leading-relaxed">
                    Customer portals display public milestones only. Internal employee communications, manager identifiers, and investigation notes are securely stripped on the server.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-brand-cream-surface border border-brand-cream-border flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 border border-primary/20">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold uppercase text-brand-deep mb-2">
                    Supervisor Approval Gates
                  </h3>
                  <p className="text-xs text-brand-deep/70 leading-relaxed">
                    Concessions above defined thresholds, policy exceptions, and customer appeasements require mandatory supervisor sign-off before financial execution.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-brand-cream-surface border border-brand-cream-border flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center mb-4 border border-amber-500/20">
                    <Database className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold uppercase text-brand-deep mb-2">
                    Tamper-Evident Audit Logging
                  </h3>
                  <p className="text-xs text-brand-deep/70 leading-relaxed">
                    Every ticket creation, AI classification, employee response, supervisor decision, and remediation action is permanently recorded in the immutable audit log.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTAKE CALL TO ACTION */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
              Ready to Experience Intelligent Resolution?
            </h2>
            <p className="text-base text-brand-deep/75 max-w-xl mx-auto">
              File a complaint with our conversational intake assistant or sign in to your enterprise workspace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link href="/intake">
                <Button size="lg" className="h-12 px-8 text-sm font-bold gap-2">
                  <Headphones className="h-4 w-4" />
                  Launch Voice or Written Intake
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/portal">
                <Button variant="outline" size="lg" className="h-12 px-6 text-sm font-bold">
                  Customer Portal
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
