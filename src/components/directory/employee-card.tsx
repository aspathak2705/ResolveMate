import * as React from "react";
import { SeedEmployee } from "@/db/seed-data";
import { Badge } from "@/components/ui/badge";
import { Mail, Briefcase, CheckCircle2, Clock, AlertCircle, ArrowUpRight, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmployeeCardProps {
  employee: Partial<SeedEmployee>;
  departmentName?: string;
  isCustomerView?: boolean;
  onSelect?: (emp: Partial<SeedEmployee>) => void;
}

export function EmployeeCard({ employee, departmentName, isCustomerView = false, onSelect }: EmployeeCardProps) {
  const availabilityColors: Record<string, { badge: "success" | "warning" | "destructive" | "secondary"; label: string; icon: any }> = {
    available: { badge: "success", label: "Available", icon: CheckCircle2 },
    busy: { badge: "warning", label: "Busy", icon: Clock },
    investigating: { badge: "secondary", label: "In Investigation", icon: Briefcase },
    on_leave: { badge: "destructive", label: "On Leave", icon: AlertCircle },
  };

  const statusConfig = availabilityColors[employee.availabilityStatus || "available"] || availabilityColors.available;
  const StatusIcon = statusConfig.icon;

  return (
    <div
      onClick={() => onSelect && onSelect(employee)}
      className="group rm-card rm-card-hover p-5 flex flex-col justify-between cursor-pointer relative overflow-hidden"
    >
      {/* Top Banner Tag */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex flex-col">
          <span className="text-[11px] font-bold font-mono tracking-wider text-brand-venice bg-brand-rock/20 px-2 py-0.5 rounded w-fit">
            {employee.employeeId}
          </span>
          <span className="text-[11px] text-brand-deep/60 mt-1 font-medium">
            {departmentName || employee.departmentId}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant={statusConfig.badge} className="flex items-center gap-1">
            <StatusIcon className="h-3 w-3" />
            <span>{statusConfig.label}</span>
          </Badge>
        </div>
      </div>

      {/* Name and Designation */}
      <div className="mb-4">
        <h4 className="font-display text-lg font-bold uppercase tracking-tight text-brand-deep group-hover:text-brand-venice transition-colors">
          {employee.fullName}
        </h4>
        <p className="text-xs font-semibold text-brand-venice-dark mt-0.5 line-clamp-1">
          {employee.designation}
        </p>
      </div>

      {/* Email / Confidentiality Notice */}
      <div className="mb-4 pt-2 border-t border-brand-venice/5 text-xs">
        {isCustomerView ? (
          <div className="flex items-center gap-1.5 text-brand-deep/50 italic bg-brand-cream/50 p-2 rounded-md">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-rock-dark shrink-0" />
            <span className="text-[11px]">Direct contact restricted (Customer View)</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-brand-deep/80 truncate font-mono text-[11px]">
            <Mail className="h-3.5 w-3.5 text-brand-venice shrink-0" />
            <span className="truncate">{employee.workEmail}</span>
          </div>
        )}
      </div>

      {/* Skills Badges */}
      <div className="mt-auto">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {employee.skills?.slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              className="rounded bg-brand-cream-surface border border-brand-cream-border px-2 py-0.5 text-[10px] font-medium text-brand-deep/80"
            >
              {skill}
            </span>
          ))}
          {(employee.skills?.length || 0) > 3 && (
            <span className="rounded bg-brand-cream px-1.5 py-0.5 text-[10px] font-bold text-brand-venice">
              +{(employee.skills?.length || 0) - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-brand-venice/5 text-[11px] text-brand-deep/60">
          <span className="text-[10px] font-mono uppercase text-brand-deep/50">Demo Seed Record</span>
          <span className="flex items-center gap-0.5 font-bold text-brand-venice group-hover:translate-x-0.5 transition-transform">
            View Details <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </div>
  );
}
