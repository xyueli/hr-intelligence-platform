"use client";

import * as React from "react";
import { UserCheckIcon, UsersIcon } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatCurrencyUsd, formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import { DEPARTMENTS, type DepartmentName, type Employee, type EmploymentStatus } from "@/types";

const PAGE_SIZE = 15;

export function EmployeeDirectoryView() {
  useDemoRevision();
  const [department, setDepartment] = React.useState<DepartmentName | "All">("All");
  const [status, setStatus] = React.useState<EmploymentStatus | "All">("All");
  const [page, setPage] = React.useState(1);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [editLocation, setEditLocation] = React.useState("");
  const [editPhone, setEditPhone] = React.useState("");

  const allEmployees = employeeService.listEmployees();
  const filteredEmployees = employeeService.listEmployees({ department, status });
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedEmployees = filteredEmployees.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectedEmployee = selectedId ? employeeService.getEmployeeById(selectedId) : null;
  const benefitPlans = employeeService.listBenefitPlans();

  const openProfile = (emp: Employee) => {
    setSelectedId(emp.id);
    setEditLocation(emp.location);
    setEditPhone(emp.phone);
  };

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedEmployee) return;
    const res = employeeService.updateProfile(selectedEmployee.id, {
      location: editLocation.trim() || selectedEmployee.location,
      phone: editPhone.trim() || selectedEmployee.phone,
    });
    if (res.ok) {
      toast.success("Demo profile updated", { description: res.message });
    }
  };

  const activeCount = allEmployees.filter((e) => e.status === "Active").length;
  const onboardingCount = allEmployees.filter((e) => e.status === "Onboarding").length;
  const onLeaveCount = allEmployees.filter((e) => e.status === "On Leave").length;

  const columns: DataTableColumn<Employee>[] = [
    {
      id: "name",
      header: "Employee",
      sortValue: (row) => row.fullName,
      cell: (row) => (
        <div className="min-w-44">
          <div className="font-medium text-text-primary">{row.fullName}</div>
          <div className="text-xs text-text-secondary">
            {row.employeeCode} · {row.email}
          </div>
        </div>
      ),
    },
    {
      id: "department",
      header: "Department & Role",
      sortValue: (row) => row.department,
      cell: (row) => (
        <div className="min-w-40">
          <div className="text-text-primary">{row.roleTitle}</div>
          <div className="text-xs text-text-secondary">
            {row.department} · {row.level}
          </div>
        </div>
      ),
    },
    {
      id: "location",
      header: "Location",
      sortValue: (row) => row.location,
      cell: (row) => <span className="text-text-secondary">{row.location}</span>,
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => <StatusIndicator label={row.status} tone={getStatusTone(row.status)} />,
    },
    {
      id: "actions",
      header: "Profile",
      align: "right",
      cell: (row) => (
        <Button type="button" size="xs" variant="outline" onClick={() => openProfile(row)}>
          View Profile
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">L1 · Employee Management</Badge>
          <Badge variant="outline">Synthetic Directory</Badge>
        </div>
        <h1 className="hids-h1 text-text-primary">Employee Directory</h1>
        <p className="mt-1 hids-body text-text-secondary">
          Browse and inspect all {formatCount(allEmployees.length)} synthetic employees across 7
          departments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Headcount"
          value={formatCount(allEmployees.length)}
          supportingText="Across 7 departments"
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Active Employees"
          value={formatCount(activeCount)}
          supportingText="Regular active roster"
          trend={{ label: "Healthy", direction: "up" }}
          icon={<UserCheckIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Onboarding"
          value={onboardingCount}
          supportingText="Pre-boarding & Day 1"
          trend={{ label: "L3 Active", direction: "neutral" }}
        />
        <KpiCard label="On Leave" value={onLeaveCount} supportingText="Scheduled leave status" />
      </div>

      <DataTable
        columns={columns}
        data={pagedEmployees}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search name, email, role, or ID..."
        searchFilter={(row, q) =>
          row.fullName.toLowerCase().includes(q) ||
          row.email.toLowerCase().includes(q) ||
          row.employeeCode.toLowerCase().includes(q) ||
          row.roleTitle.toLowerCase().includes(q)
        }
        toolbarExtra={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <Select
                value={department}
                onValueChange={(v) => {
                  if (v) {
                    setDepartment(v as DepartmentName | "All");
                    setPage(1);
                  }
                }}
              >
                <SelectTrigger size="sm" aria-label="Filter by department">
                  <SelectValue>{department === "All" ? "All Departments" : department}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Departments</SelectItem>
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-36">
              <Select
                value={status}
                onValueChange={(v) => {
                  if (v) {
                    setStatus(v as EmploymentStatus | "All");
                    setPage(1);
                  }
                }}
              >
                <SelectTrigger size="sm" aria-label="Filter by status">
                  <SelectValue>{status === "All" ? "All Statuses" : status}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Onboarding">Onboarding</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                  <SelectItem value="Offboarding">Offboarding</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        }
      />

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-xs text-text-secondary">
        <span className="hids-numeric">
          Showing {(safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredEmployees.length)} of {filteredEmployees.length}{" "}
          employees
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="hids-numeric font-medium text-text-primary">
            Page {safePage} / {totalPages}
          </span>
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Employee Profile Drawer */}
      <Drawer
        open={Boolean(selectedEmployee)}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DrawerContent side="right">
          {selectedEmployee && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusIndicator
                    label={selectedEmployee.status}
                    tone={getStatusTone(selectedEmployee.status)}
                  />
                  <Badge variant="neutral">{selectedEmployee.employeeCode}</Badge>
                </div>
                <DrawerTitle className="mt-1">{selectedEmployee.fullName}</DrawerTitle>
                <DrawerDescription>
                  {selectedEmployee.roleTitle} · {selectedEmployee.department} (
                  {selectedEmployee.level})
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex-1 overflow-y-auto p-6">
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="benefits">Benefits</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-4 flex flex-col gap-4">
                    <div className="grid gap-2.5 rounded-md border border-border bg-surface-muted p-3.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Email</span>
                        <span className="font-medium text-text-primary">
                          {selectedEmployee.email}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Manager</span>
                        <span className="font-medium text-text-primary">
                          {selectedEmployee.managerName ?? "Department Lead"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Hire Date</span>
                        <span className="hids-numeric font-medium text-text-primary">
                          {formatDate(selectedEmployee.hireDate)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Base Band (HR View)</span>
                        <span className="hids-numeric font-medium text-text-primary">
                          {formatCurrencyUsd(selectedEmployee.annualBaseSalaryUsd)}
                        </span>
                      </div>
                    </div>

                    <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
                      <FormField id="emp-edit-loc" label="Work Location">
                        <Input
                          id="emp-edit-loc"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                        />
                      </FormField>
                      <FormField id="emp-edit-phone" label="Demo Phone">
                        <Input
                          id="emp-edit-phone"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                        />
                      </FormField>
                      <Button type="submit" size="sm">
                        Save Demo Edits
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="documents" className="mt-4 flex flex-col gap-2.5 text-xs">
                    <div className="rounded-md border border-border bg-surface-muted p-3.5">
                      <div className="font-medium text-text-primary">
                        Signed Employment Agreement (Demo)
                      </div>
                      <div className="mt-1 text-text-secondary">
                        Verified on {formatDate(selectedEmployee.hireDate)} · Synthetic archive
                      </div>
                    </div>
                    <div className="rounded-md border border-border bg-surface-muted p-3.5">
                      <div className="font-medium text-text-primary">
                        Tax &amp; Policy Acknowledgment
                      </div>
                      <div className="mt-1 text-text-secondary">Status: Completed (Demo)</div>
                    </div>
                  </TabsContent>

                  <TabsContent value="benefits" className="mt-4 flex flex-col gap-2.5 text-xs">
                    {benefitPlans.map((plan) => (
                      <div
                        key={plan.id}
                        className="rounded-md border border-border bg-surface-muted p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-text-primary">{plan.name}</span>
                          <StatusIndicator label={plan.status} tone={getStatusTone(plan.status)} />
                        </div>
                        <p className="mt-1 text-text-secondary">{plan.coverageSummary}</p>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </div>

              <DrawerFooter>
                <Button type="button" variant="outline" onClick={() => setSelectedId(null)}>
                  Close
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
