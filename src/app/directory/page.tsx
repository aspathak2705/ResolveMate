"use client";

import * as React from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { EmployeeCard } from "@/components/directory/employee-card";
import { EmployeeModal } from "@/components/directory/employee-modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SeedEmployee, SeedDepartment } from "@/db/seed-data";
import { Search, Filter, Shield, Users, RefreshCw, ChevronLeft, ChevronRight, CheckCircle2, ShieldAlert, UserPlus, X } from "lucide-react";
import { UserRole } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export default function DirectoryPage() {
  const [employees, setEmployees] = React.useState<Partial<SeedEmployee>[]>([]);
  const [departments, setDepartments] = React.useState<SeedDepartment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [selectedDept, setSelectedDept] = React.useState("all");
  const [selectedStatus, setSelectedStatus] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);
  const [currentRole, setCurrentRole] = React.useState<UserRole>("employee");
  const [isCustomerView, setIsCustomerView] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<Partial<SeedEmployee> | null>(null);

  // Admin staff provisioning modal state
  const [provisionOpen, setProvisionOpen] = React.useState(false);
  const [provEmpId, setProvEmpId] = React.useState("");
  const [provName, setProvName] = React.useState("");
  const [provEmail, setProvEmail] = React.useState("");
  const [provRole, setProvRole] = React.useState<"employee" | "supervisor">("employee");
  const [provPassword, setProvPassword] = React.useState("");
  const [provSubmitting, setProvSubmitting] = React.useState(false);
  const [provMessage, setProvMessage] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const fetchDirectory = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        departmentId: selectedDept,
        availabilityStatus: selectedStatus,
        page: page.toString(),
        limit: "12",
      });

      const res = await fetch(`/api/directory?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setEmployees(data.data);
        setDepartments(data.departments);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
        setCurrentRole(data.role);
        setIsCustomerView(data.isCustomerView);
      }
    } catch (err) {
      console.error("Failed to load directory", err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedDept, selectedStatus, page]);

  React.useEffect(() => {
    fetchDirectory();
  }, [fetchDirectory]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-deep">
      <Header initialRole={currentRole} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title & Breadcrumb */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-venice mb-1">
              <span>Company Intelligence</span>
              <span>/</span>
              <span>Global Teammate Directory</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-brand-deep">
              Employee Directory
            </h1>
            <p className="text-sm text-brand-deep/75 mt-1 max-w-2xl font-normal">
              Structured company roster across 7 operational divisions. ResolveMate routes investigation tasks,
              verifies physical findings, and dispatches employee actions through these verified teammates.
            </p>
          </div>

          {/* Role Status Tag & Admin Provisioning */}
          <div className="flex items-center gap-2">
            {currentRole === "administrator" && (
              <Button
                size="sm"
                onClick={() => {
                  setProvMessage(null);
                  if (employees[0] && !provEmpId) {
                    setProvEmpId(employees[0].employeeId || employees[0].id || "");
                    setProvName(employees[0].fullName || "");
                    setProvEmail(employees[0].workEmail || "");
                  }
                  setProvisionOpen(true);
                }}
                className="gap-1.5 text-xs font-bold"
              >
                <UserPlus className="h-4 w-4" /> Provision Staff Account
              </Button>
            )}
            {isCustomerView ? (
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs text-amber-950 shadow-xs">
                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold">Customer Boundary Active</span>
                  <p className="text-[10px] text-amber-900/80">Employee emails and internal hierarchy hidden</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-white border border-brand-venice/20 px-3.5 py-2 text-xs shadow-xs">
                <Shield className="h-4 w-4 text-brand-venice shrink-0" />
                <div>
                  <span className="font-bold text-brand-deep uppercase tracking-wide">
                    {currentRole} Access
                  </span>
                  <p className="text-[10px] text-brand-deep/60">Full internal directory unlocked</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filter & Search Bar Card */}
        <div className="rm-card p-5 mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-deep/40" />
              <Input
                placeholder="Search by name, employee ID, designation, skill, or responsibility..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10 h-10 bg-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-brand-cream-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep focus:outline-none focus:ring-2 focus:ring-brand-venice"
              >
                <option value="all">All Availability Statuses</option>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="investigating">In Investigation</option>
                <option value="on_leave">On Leave</option>
              </select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setSelectedDept("all");
                  setSelectedStatus("all");
                  setPage(1);
                }}
                className="h-10 text-xs gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </div>

          {/* Department Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
            <button
              onClick={() => {
                setSelectedDept("all");
                setPage(1);
              }}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all",
                selectedDept === "all"
                  ? "bg-brand-venice text-white shadow-xs"
                  : "bg-brand-cream-surface border border-brand-cream-border text-brand-deep/80 hover:bg-brand-cream/60"
              )}
            >
              All Divisions ({departments.length})
            </button>
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => {
                  setSelectedDept(dept.id);
                  setPage(1);
                }}
                className={cn(
                  "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5",
                  selectedDept === dept.id
                    ? "bg-brand-venice text-white shadow-xs"
                    : "bg-brand-cream-surface border border-brand-cream-border text-brand-deep/80 hover:bg-brand-cream/60"
                )}
              >
                <span>{dept.name}</span>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.2 text-[10px]",
                    selectedDept === dept.id
                      ? "bg-white/20 text-white"
                      : "bg-brand-rock/30 text-brand-venice font-bold"
                  )}
                >
                  {dept.code}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Directory Results Counter */}
        <div className="flex items-center justify-between mb-4 px-1">
          <p className="text-xs font-semibold text-brand-deep/70">
            Showing <span className="text-brand-venice font-bold">{employees.length}</span> of{" "}
            <span className="text-brand-deep font-bold">{totalCount}</span> verified directory records
            {selectedDept !== "all" && " in selected division"}
          </p>
          <span className="text-[11px] font-mono text-brand-deep/50 uppercase">
            Page {page} of {totalPages || 1}
          </span>
        </div>

        {/* Employee Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rm-card p-5 h-64 animate-pulse space-y-4">
                <div className="h-4 bg-brand-cream-border rounded w-1/3" />
                <div className="h-6 bg-brand-cream-border rounded w-3/4" />
                <div className="h-4 bg-brand-cream-border rounded w-1/2" />
                <div className="h-10 bg-brand-cream-border/50 rounded" />
              </div>
            ))}
          </div>
        ) : employees.length === 0 ? (
          <div className="rm-card p-12 text-center max-w-md mx-auto my-12 space-y-3">
            <Users className="h-12 w-12 text-brand-rock mx-auto" />
            <h3 className="font-display text-xl font-bold uppercase text-brand-deep">
              No Directory Records Found
            </h3>
            <p className="text-xs text-brand-deep/60">
              No employees matched your current search filters. Try clearing the query or selecting another department.
            </p>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedDept("all");
                setSelectedStatus("all");
              }}
              className="mt-2"
            >
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {employees.map((emp) => {
              const dept = departments.find((d) => d.id === emp.departmentId);
              return (
                <EmployeeCard
                  key={emp.id}
                  employee={emp}
                  departmentName={dept?.name}
                  isCustomerView={isCustomerView}
                  onSelect={(selected) => setSelectedEmployee(selected)}
                />
              );
            })}
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="gap-1 text-xs"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="text-xs font-bold text-brand-deep px-3">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="gap-1 text-xs"
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>

      {/* Detail Modal */}
      <EmployeeModal
        employee={selectedEmployee}
        departments={departments}
        isCustomerView={isCustomerView}
        onClose={() => setSelectedEmployee(null)}
      />

      {/* Administrator Staff Provisioning Modal */}
      {provisionOpen && currentRole === "administrator" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/50 backdrop-blur-xs p-4">
          <div className="rm-card max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 bg-white shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-brand-venice/15">
              <h3 className="font-display text-lg font-bold uppercase text-brand-deep">
                Provision Staff Account
              </h3>
              <button
                onClick={() => setProvisionOpen(false)}
                className="text-brand-deep/50 hover:text-brand-deep"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setProvSubmitting(true);
                setProvMessage(null);
                try {
                  const res = await fetch("/api/admin/provision-user", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      employeeId: provEmpId,
                      name: provName,
                      email: provEmail,
                      role: provRole,
                      tempPassword: provPassword,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setProvMessage({ type: "err", text: data.message || data.error || "Provisioning failed" });
                  } else {
                    setProvMessage({ type: "ok", text: data.message });
                    setProvPassword("");
                  }
                } catch (err: any) {
                  setProvMessage({ type: "err", text: err.message });
                } finally {
                  setProvSubmitting(false);
                }
              }}
              className="space-y-3 text-xs"
            >
              {provMessage && (
                <div
                  className={`p-2.5 rounded border ${
                    provMessage.type === "ok"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-red-50 border-red-200 text-red-800"
                  }`}
                >
                  {provMessage.text}
                </div>
              )}

              <div>
                <label className="block font-bold uppercase text-[10px] mb-1">
                  Select Directory Employee
                </label>
                <select
                  value={provEmpId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setProvEmpId(id);
                    const match = employees.find((emp) => (emp.employeeId || emp.id) === id);
                    if (match) {
                      setProvName(match.fullName || "");
                      setProvEmail(match.workEmail || "");
                    }
                  }}
                  className="w-full rounded-lg border border-brand-cream-border bg-white p-2 text-xs"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.employeeId || emp.id}>
                      {emp.fullName} ({emp.employeeId}) — {emp.designation}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold uppercase text-[10px] mb-1">Full Name</label>
                <Input
                  value={provName}
                  onChange={(e) => setProvName(e.target.value)}
                  required
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold uppercase text-[10px] mb-1">Work Email</label>
                <Input
                  type="email"
                  value={provEmail}
                  onChange={(e) => setProvEmail(e.target.value)}
                  required
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold uppercase text-[10px] mb-1">Assigned Role</label>
                <select
                  value={provRole}
                  onChange={(e) => setProvRole(e.target.value as "employee" | "supervisor")}
                  className="w-full rounded-lg border border-brand-cream-border bg-white p-2 text-xs"
                >
                  <option value="employee">Employee</option>
                  <option value="supervisor">Supervisor</option>
                </select>
              </div>

              <div>
                <label className="block font-bold uppercase text-[10px] mb-1">
                  Temporary Password (min 8 chars)
                </label>
                <Input
                  type="password"
                  value={provPassword}
                  onChange={(e) => setProvPassword(e.target.value)}
                  required
                  minLength={8}
                  className="h-8 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setProvisionOpen(false)}>
                  Close
                </Button>
                <Button type="submit" size="sm" disabled={provSubmitting}>
                  {provSubmitting ? "Provisioning..." : "Create Staff Account"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
