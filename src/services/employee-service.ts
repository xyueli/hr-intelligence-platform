import {
  getDemoState,
  mutateSubmitHrServiceRequest,
  mutateSubmitLeaveRequest,
  mutateUpdateCourseProgress,
  mutateUpdateEmployeeProfile,
  subscribeDemoStore,
} from "@/mocks/demo-store";
import type {
  BenefitPlan,
  Course,
  DepartmentName,
  DemoActionResult,
  Employee,
  EmploymentStatus,
  HrServiceCategory,
  HrServiceRequest,
  LeaveBalance,
  LeaveRequest,
  LeaveType,
  PayslipSummary,
  UnifiedEmployeeRequest,
} from "@/types";

export interface EmployeeFilter {
  department?: DepartmentName | "All";
  status?: EmploymentStatus | "All";
  search?: string;
}

export const employeeService = {
  subscribe: subscribeDemoStore,

  getCurrentEmployee(): Employee {
    const state = getDemoState();
    return state.employees.find((emp) => emp.id === state.currentEmployeeId) ?? state.employees[0];
  },

  listEmployees(filter?: EmployeeFilter): Employee[] {
    const { employees } = getDemoState();
    const search = filter?.search?.trim().toLowerCase() ?? "";

    return employees.filter((emp) => {
      if (
        filter?.department &&
        filter.department !== "All" &&
        emp.department !== filter.department
      ) {
        return false;
      }
      if (filter?.status && filter.status !== "All" && emp.status !== filter.status) {
        return false;
      }
      if (search) {
        const haystack =
          `${emp.fullName} ${emp.email} ${emp.employeeCode} ${emp.roleTitle} ${emp.department}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  },

  getEmployeeById(id: string): Employee | null {
    return getDemoState().employees.find((emp) => emp.id === id) ?? null;
  },

  updateProfile(
    employeeId: string,
    updates: Partial<Pick<Employee, "location" | "phone" | "skills">>
  ): DemoActionResult<Employee> {
    const updated = mutateUpdateEmployeeProfile(employeeId, updates);
    if (!updated) {
      return {
        ok: false,
        error: "Employee not found.",
        message: "Unable to update profile.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: updated,
      message: "Demo profile updated for current session.",
      isSimulated: true,
    };
  },

  getLeaveBalance(employeeId?: string): LeaveBalance {
    const state = getDemoState();
    const id = employeeId ?? state.currentEmployeeId;
    return (
      state.leaveBalances[id] ?? {
        employeeId: id,
        year: 2026,
        annualTotal: 20,
        annualUsed: 0,
        annualRemaining: 20,
        sickTotal: 10,
        sickUsed: 0,
        sickRemaining: 10,
        personalTotal: 5,
        personalUsed: 0,
        personalRemaining: 5,
      }
    );
  },

  listLeaveRequests(employeeId?: string): LeaveRequest[] {
    const state = getDemoState();
    if (!employeeId) return state.leaveRequests;
    return state.leaveRequests.filter((r) => r.employeeId === employeeId);
  },

  submitLeaveRequest(input: {
    employeeId?: string;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
  }): DemoActionResult<LeaveRequest> {
    if (!input.startDate || !input.endDate || input.days <= 0 || !input.reason.trim()) {
      return {
        ok: false,
        error: "Valid dates, positive day count, and reason are required.",
        message: "Leave validation failed.",
        isSimulated: true,
      };
    }

    const state = getDemoState();
    const { request } = mutateSubmitLeaveRequest({
      employeeId: input.employeeId ?? state.currentEmployeeId,
      leaveType: input.leaveType,
      startDate: input.startDate,
      endDate: input.endDate,
      days: input.days,
      reason: input.reason.trim(),
    });

    return {
      ok: true,
      data: request,
      message: "Demo leave request submitted to My Requests and HR Task Center.",
      isSimulated: true,
    };
  },

  listHrServiceRequests(employeeId?: string): HrServiceRequest[] {
    const state = getDemoState();
    if (!employeeId) return state.hrServiceRequests;
    return state.hrServiceRequests.filter((r) => r.employeeId === employeeId);
  },

  submitHrServiceRequest(input: {
    employeeId?: string;
    category: HrServiceCategory;
    subject: string;
    details: string;
  }): DemoActionResult<HrServiceRequest> {
    if (!input.subject.trim() || !input.details.trim()) {
      return {
        ok: false,
        error: "Subject and details are required.",
        message: "HR Service request validation failed.",
        isSimulated: true,
      };
    }

    const state = getDemoState();
    const { request } = mutateSubmitHrServiceRequest({
      employeeId: input.employeeId ?? state.currentEmployeeId,
      category: input.category,
      subject: input.subject.trim(),
      details: input.details.trim(),
    });

    return {
      ok: true,
      data: request,
      message: "Demo HR service ticket submitted to My Requests and HR Task Center.",
      isSimulated: true,
    };
  },

  listUnifiedRequests(employeeId?: string): UnifiedEmployeeRequest[] {
    const state = getDemoState();
    const targetId = employeeId ?? state.currentEmployeeId;

    const leaves: UnifiedEmployeeRequest[] = state.leaveRequests
      .filter((r) => r.employeeId === targetId)
      .map((r) => ({
        id: r.id,
        kind: "leave",
        title: `${r.leaveType} Leave (${r.days} ${r.days === 1 ? "day" : "days"})`,
        categoryLabel: "Leave & Attendance",
        submittedAt: r.submittedAt,
        status: r.status,
        summary: `${r.startDate} to ${r.endDate} — ${r.reason}`,
        linkedTaskId: r.linkedTaskId,
        note: r.reviewerNote,
      }));

    const services: UnifiedEmployeeRequest[] = state.hrServiceRequests
      .filter((r) => r.employeeId === targetId)
      .map((r) => ({
        id: r.id,
        kind: "hr-service",
        title: r.subject,
        categoryLabel: r.category,
        submittedAt: r.submittedAt,
        status: r.status,
        summary: r.details,
        linkedTaskId: r.linkedTaskId,
        note: r.resolutionNote,
      }));

    return [...leaves, ...services].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  },

  listPayslips(employeeId?: string): PayslipSummary[] {
    const state = getDemoState();
    const targetId = employeeId ?? state.currentEmployeeId;
    return state.payslips.filter((p) => p.employeeId === targetId);
  },

  listBenefitPlans(): BenefitPlan[] {
    return getDemoState().benefitPlans;
  },

  listCourses(): Course[] {
    return getDemoState().courses;
  },

  updateCourseProgress(courseId: string, progressPercent: number): boolean {
    return mutateUpdateCourseProgress(courseId, progressPercent);
  },
};
