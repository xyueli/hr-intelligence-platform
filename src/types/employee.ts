import type { DepartmentName } from "@/types/common";

export type EmploymentStatus = "Active" | "Onboarding" | "On Leave" | "Offboarding" | "Exited";

export type EmploymentType = "Full-time" | "Contract" | "Intern";

export type PerformanceBand = "Exceeds" | "Meets" | "Developing";

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  department: DepartmentName;
  roleTitle: string;
  level: string;
  location: string;
  managerId: string | null;
  managerName: string | null;
  hireDate: string;
  status: EmploymentStatus;
  employmentType: EmploymentType;
  phone: string;
  annualBaseSalaryUsd: number;
  performanceBand: PerformanceBand;
  engagementScore: number;
  skills: string[];
}

export type LeaveType = "Annual" | "Sick" | "Personal" | "Parental";

export type RequestStatus = "Pending" | "In Review" | "Approved" | "Rejected";

export interface LeaveBalance {
  employeeId: string;
  year: number;
  annualTotal: number;
  annualUsed: number;
  annualRemaining: number;
  sickTotal: number;
  sickUsed: number;
  sickRemaining: number;
  personalTotal: number;
  personalUsed: number;
  personalRemaining: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: DepartmentName;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: RequestStatus;
  submittedAt: string;
  reviewerNote?: string;
  linkedTaskId?: string;
}

export type HrServiceCategory =
  | "Employment Verification"
  | "Contract Copy"
  | "Profile Update"
  | "General Enquiry"
  | "Workplace Support";

export interface HrServiceRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: DepartmentName;
  category: HrServiceCategory;
  subject: string;
  details: string;
  status: RequestStatus;
  submittedAt: string;
  updatedAt: string;
  resolutionNote?: string;
  linkedTaskId?: string;
}

export interface UnifiedEmployeeRequest {
  id: string;
  kind: "leave" | "hr-service";
  title: string;
  categoryLabel: string;
  submittedAt: string;
  status: RequestStatus;
  summary: string;
  linkedTaskId?: string;
  note?: string;
}

export interface PayslipSummary {
  id: string;
  employeeId: string;
  periodLabel: string;
  payDate: string;
  grossPayUsd: number;
  taxWithheldUsd: number;
  benefitsDeductionUsd: number;
  netPayUsd: number;
  isDemoOnly: true;
}

export interface BenefitPlan {
  id: string;
  name: string;
  category: "Health" | "Wellness" | "Retirement" | "Insurance";
  coverageSummary: string;
  monthlyEmployerContributionUsd: number;
  status: "Enrolled" | "Eligible";
}

export interface Course {
  id: string;
  title: string;
  category: string;
  durationHours: number;
  level: "Foundation" | "Intermediate" | "Advanced";
  skillsCovered: string[];
  enrollmentStatus: "Not Started" | "In Progress" | "Completed";
  progressPercent: number;
}
