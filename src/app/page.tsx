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
  CheckCircle,
  Database,
  Cpu,
  Layers,
  Building2,
  AlertTriangle,
  UserCheck,
} from "lucide-react";
import { SEED_DEPARTMENTS } from "@/db/seed-data";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header />

      <main className="flex-1">
        {/* Z-SHAPED HERO SECTION */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-brand-venice/15">
          {/* Subtle architectural background grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#16587b0a_1px,transparent_1px),linear-gradient(to_bottom,#16587b0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
              {/* Top Z-anchor: Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-venice/30 bg-white/80 px-4 py-1.5 shadow-xs">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-display text-xs font-bold uppercase tracking-wider text-brand-venice">
                  Phase 1 Production Foundation • Company Intelligence Live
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

              {/* Subtitle Sans */}
              <p className="text-base sm:text-lg text-brand-deep/70 max-w-2xl leading-relaxed font-normal">
                Autonomous resolution built with enterprise discipline. Powered by Neon PostgreSQL,
                normalized Drizzle ORM schemas, strict server-side role boundaries, and 224 verified company directory teammates.
              </p>

              {/* Primary Call to Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                <Link href="/directory">
                  <Button size="lg" className="h-12 px-7 text-sm font-bold gap-2">
                    <Users className="h-4 w-4" />
                    Explore Employee Directory (224)
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>

                <Link href="/intelligence">
                  <Button variant="secondary" size="lg" className="h-12 px-7 text-sm font-bold gap-2">
                    <Compass className="h-4 w-4" />
                    Department Intelligence & SLAs
                  </Button>
                </Link>

                <Link href="/login">
                  <Button variant="outline" size="lg" className="h-12 px-5 text-sm font-bold gap-2">
                    <Lock className="h-4 w-4" />
                    Role Switcher & Logins
                  </Button>
                </Link>
              </div>
            </div>

            {/* Z-PATTERN VISUAL WORKFLOW: The 5-Step Resolution Engine */}
            <div className="mt-16 pt-12 border-t border-brand-venice/10">
              <div className="text-center mb-8">
                <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                  End-to-End Resolution Pipeline
                </span>
                <h3 className="font-display text-2xl font-bold uppercase text-brand-deep mt-1">
                  How ResolveMate Operates
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  {
                    step: "01",
                    title: "Customer Voice & Intake",
                    desc: "Receives natural voice complaints or customer portal submissions with instant sentiment & urgency scoring.",
                    tag: "Intake",
                  },
                  {
                    step: "02",
                    title: "AI Investigation Routing",
                    desc: "Autonomously routes targeted questions to designated employees across 7 divisions based on skills & availability.",
                    tag: "Intelligence",
                  },
                  {
                    step: "03",
                    title: "Structured Evidence",
                    desc: "Gathers verifiable employee findings, barcode logs, photos, and WMS bin audits via structured workflows.",
                    tag: "Verification",
                  },
                  {
                    step: "04",
                    title: "Supervisor Approvals",
                    desc: "Enforces policy guardrails, max refund thresholds, and escalates exceptions to human supervisors.",
                    tag: "Governance",
                  },
                  {
                    step: "05",
                    title: "Controlled Actions",
                    desc: "Executes verified remediation (replacement, refund, return label) and keeps customer synchronized in real-time.",
                    tag: "Outcome",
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

        {/* 7 OPERATIONAL DIVISIONS (CARD / BLOCK LAYOUT) */}
        <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                Company Directory Architecture
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-brand-deep mt-1">
                7 Operational Divisions • 224 Seed Teammates
              </h2>
              <p className="text-sm text-brand-deep/70 max-w-2xl mt-1">
                Every department features hierarchical role structures (VP, Managers, Leads, Specialists, and Associates),
                with concrete responsibilities and SLA targets.
              </p>
            </div>

            <Link href="/directory">
              <Button variant="default" size="sm" className="gap-1.5 text-xs">
                View Full 224 Directory Records <ArrowRight className="h-3.5 w-3.5" />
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
                  <span className="font-semibold text-brand-deep/60">Headcount</span>
                  <span className="font-bold font-mono text-brand-venice">32 Teammates</span>
                </div>
              </div>
            ))}

            {/* Summary Block */}
            <div className="rm-card-cream p-6 flex flex-col justify-between border-dashed border-brand-venice/30">
              <div>
                <span className="font-mono text-xs font-bold text-brand-venice bg-brand-rock/30 px-2 py-0.5 rounded">
                  TOTAL
                </span>
                <h3 className="font-display text-xl font-bold uppercase tracking-tight text-brand-deep mt-3">
                  Company Directory Summary
                </h3>
                <p className="text-xs text-brand-deep/70 mt-2 leading-relaxed">
                  Total of 224 realistic employee records with full managerial hierarchy, verified skill tags,
                  and dynamic availability statuses.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-brand-cream-border">
                <Link href="/directory" className="text-xs font-bold text-brand-venice hover:underline flex items-center gap-1">
                  Filter by Department & Skills →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECURITY FOUNDATION & DATA BOUNDARIES */}
        <section className="py-16 bg-white border-y border-brand-venice/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
                  Security & Access Architecture
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-brand-deep mt-1">
                  Server-Side Role Boundaries
                </h2>
                <p className="text-sm text-brand-deep/75 mt-3 leading-relaxed">
                  Customer-visible interfaces are strictly separated from confidential internal discussions,
                  employee email addresses, and supervisor intervention notes. Server-side authorization ensures
                  sensitive records are completely stripped before serialization.
                </p>

                <div className="space-y-4 mt-6">
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
                    <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <span className="font-bold text-brand-deep uppercase">Customer Role Isolation</span>
                      <p className="text-brand-deep/70 mt-0.5">
                        Customers view only public event timelines and verified outcomes. Internal work emails, manager IDs, and investigation form drafts are never returned in queries.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
                    <Lock className="h-5 w-5 text-brand-venice shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <span className="font-bold text-brand-deep uppercase">Supervisor Sign-Off Thresholds</span>
                      <p className="text-brand-deep/70 mt-0.5">
                        High-value refunds and policy overrides enforce mandatory supervisor sign-offs before business actions can be executed.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
                    <Database className="h-5 w-5 text-brand-rock-dark shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <span className="font-bold text-brand-deep uppercase">Tamper-Evident Audit Logging</span>
                      <p className="text-brand-deep/70 mt-0.5">
                        Every state change, role elevation, and policy exception is permanently recorded in the normalized audit history table.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Boundary Visual Comparison */}
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-brand-cream border border-brand-venice/20 shadow-card">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-1 rounded">
                      Customer View Query
                    </span>
                    <Badge variant="outline" className="text-[10px]">Public Boundary</Badge>
                  </div>
                  <pre className="text-[11px] font-mono bg-white p-3.5 rounded-xl border border-brand-cream-border overflow-x-auto text-brand-deep">
{`{
  "ticketNumber": "TKT-2026-0812",
  "category": "Damaged In Transit",
  "status": "investigating",
  "publicTimeline": [
    { "event": "Ticket created", "visible": true },
    { "event": "Investigation in progress", "visible": true }
  ]
  // RESTRICTED: employeeEmail, managerId,
  // supervisorNotes, and tasks are STRIPPED
}`}
                  </pre>
                </div>

                <div className="p-5 rounded-2xl bg-brand-venice-dark text-white shadow-elevated">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-brand-rock bg-white/10 px-2.5 py-1 rounded">
                      Internal Intelligence Query
                    </span>
                    <Badge variant="default" className="text-[10px] bg-brand-venice">Employee / Supervisor</Badge>
                  </div>
                  <pre className="text-[11px] font-mono bg-brand-deep text-brand-cream/90 p-3.5 rounded-xl border border-white/10 overflow-x-auto">
{`{
  "ticketNumber": "TKT-2026-0812",
  "assignedDepartment": "Shipping & Logistics",
  "assignedEmployee": {
    "fullName": "Dominic Zhao",
    "workEmail": "dominic.zhao@resolvemate.internal",
    "managerId": "emp_shl_001"
  },
  "confidentialFindings": "Carrier GPS telematics discrepancy detected",
  "supervisorApproval": "Pending Review (Threshold: $300)"
}`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5-PHASE ROADMAP OVERVIEW */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold font-mono uppercase tracking-widest text-brand-venice">
              Product Roadmap
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-brand-deep mt-1">
              Five-Phase Implementation Plan
            </h2>
            <p className="text-sm text-brand-deep/70 mt-2 font-normal">
              Phase 1 establishes the production-quality foundation, design system, directory, and security schema.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                phase: "Phase 1",
                title: "Foundation & Directory",
                status: "Completed",
                active: true,
                items: ["Design tokens & colors", "210+ Directory records", "11 Normalized DB tables", "Role-based access boundaries"],
              },
              {
                phase: "Phase 2",
                title: "Voice & Investigation",
                status: "Architecture Ready",
                active: false,
                items: ["Voice agent intake", "Employee inquiry dispatch", "Structured findings forms", "Ticket tracking portal"],
              },
              {
                phase: "Phase 3",
                title: "Policy & Routing",
                status: "Planned",
                active: false,
                items: ["AI Department router", "Google Forms automation", "Contextual employee emails", "Confidence scoring"],
              },
              {
                phase: "Phase 4",
                title: "Supervision & Actions",
                status: "Planned",
                active: false,
                items: ["Supervisor approval queue", "Permitted action execution", "Outcome verification checks", "Refund/replacement limits"],
              },
              {
                phase: "Phase 5",
                title: "Synchronized Boards",
                status: "Planned",
                active: false,
                items: ["Synchronized public/internal boards", "Live customer notifications", "Audit trail dashboard", "Production deployment"],
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className={`rm-card p-5 flex flex-col justify-between ${
                  p.active ? "border-brand-venice border-2 bg-white shadow-elevated" : "opacity-85"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-venice">{p.phase}</span>
                    <Badge variant={p.active ? "success" : "outline"} className="text-[10px]">
                      {p.status}
                    </Badge>
                  </div>
                  <h4 className="font-display text-base font-bold uppercase text-brand-deep mb-3">
                    {p.title}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-brand-deep/75">
                    {p.items.map((it, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-brand-venice mt-1.5 shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
