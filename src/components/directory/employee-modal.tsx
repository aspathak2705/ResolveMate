"use client";

import * as React from "react";
import { SeedEmployee, SeedDepartment } from "@/db/seed-data";
import { Modal } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Mail, Briefcase, CheckCircle2, Clock, AlertCircle, ShieldAlert, Award, FileSpreadsheet, ArrowRight, UserCheck } from "lucide-react";

interface EmployeeModalProps {
  employee: Partial<SeedEmployee> | null;
  departments: SeedDepartment[];
  isCustomerView?: boolean;
  onClose: () => void;
}

export function EmployeeModal({ employee, departments, isCustomerView = false, onClose }: EmployeeModalProps) {
  if (!employee) return null;

  const department = departments.find((d) => d.id === employee.departmentId);

  return (
    <Modal
      isOpen={!!employee}
      onClose={onClose}
      title={employee.fullName}
      description={`${employee.designation} • ${department?.name || employee.departmentId}`}
    >
      <div className="space-y-6 pt-2">
        {/* Identifier and Availability Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-brand-cream-surface border border-brand-cream-border">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold bg-brand-venice text-white px-2.5 py-1 rounded-md">
              {employee.employeeId}
            </span>
            <Badge variant="outline" className="text-xs">
              {department?.code} Division
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-brand-deep/70">Status:</span>
            <span className="capitalize font-bold text-xs text-brand-venice px-2 py-0.5 rounded bg-brand-rock/30">
              {employee.availabilityStatus?.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Security Boundary Notice for Customers */}
        {isCustomerView && (
          <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs">
            <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Confidential Internal Boundary Enforced</p>
              <p className="text-amber-900/80 mt-0.5">
                Work email, direct supervisor chain, and internal performance notes are shielded from customer-facing queries per enterprise security policies.
              </p>
            </div>
          </div>
        )}

        {/* Reporting Hierarchy (Internal View) */}
        {!isCustomerView && (
          <div className="p-4 rounded-xl bg-white border border-brand-venice/10 space-y-2">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-brand-deep flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-brand-venice" /> Reporting Hierarchy
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div className="p-2.5 rounded bg-brand-cream/40 border border-brand-cream-border">
                <span className="text-brand-deep/50 block text-[10px] uppercase font-bold">Reporting Manager</span>
                <span className="font-semibold text-brand-deep font-mono">
                  {employee.managerId ? employee.managerId.toUpperCase() : "Executive Department Head"}
                </span>
              </div>
              <div className="p-2.5 rounded bg-brand-cream/40 border border-brand-cream-border">
                <span className="text-brand-deep/50 block text-[10px] uppercase font-bold">Work Email</span>
                <span className="font-semibold text-brand-venice font-mono truncate block">
                  {employee.workEmail}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Core Responsibilities */}
        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-brand-deep mb-2 flex items-center gap-1.5">
            <Briefcase className="h-4 w-4 text-brand-venice" /> Core Operational Responsibilities
          </h4>
          <ul className="space-y-1.5 text-xs">
            {employee.responsibilities?.map((resp, i) => (
              <li key={i} className="flex items-start gap-2 p-2 rounded bg-white border border-brand-venice/5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-venice mt-1.5 shrink-0" />
                <span className="text-brand-deep/85 font-medium">{resp}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Verified Skills */}
        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-brand-deep mb-2 flex items-center gap-1.5">
            <Award className="h-4 w-4 text-brand-venice" /> Verified Skills & Certifications
          </h4>
          <div className="flex flex-wrap gap-2">
            {employee.skills?.map((skill, i) => (
              <span
                key={i}
                className="rounded-lg bg-brand-cream-surface border border-brand-cream-border px-2.5 py-1 text-xs font-semibold text-brand-deep"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Phase 2 Preview Integration */}
        <div className="p-3.5 rounded-xl bg-brand-venice/5 border border-brand-venice/20 flex items-center justify-between text-xs">
          <div>
            <p className="font-bold text-brand-venice font-display uppercase tracking-wide">
              Phase 2 Investigation Routing Ready
            </p>
            <p className="text-[11px] text-brand-deep/70">
              AI investigation tasks will dispatch structured forms to this teammate.
            </p>
          </div>
          <span className="text-[10px] uppercase font-bold bg-brand-venice text-white px-2 py-1 rounded">
            Target Ready
          </span>
        </div>
      </div>
    </Modal>
  );
}
