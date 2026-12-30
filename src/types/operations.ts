import type { DepartmentName } from "@/types/common";

export type TaskCategory =
  "Leave Approval" | "HR Service" | "Onboarding" | "Recruitment" | "Compliance";

export type TaskStatus = "Pending" | "In Progress" | "Completed" | "Rejected";

export type TaskPriority = "High" | "Medium" | "Low";

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeName: string;
  requesterName?: string;
  dueDate: string;
  createdAt: string;
  sourceModule: "Employee Leave" | "HR Services" | "Offer Handoff" | "Recruitment" | "Operations";
  linkedEntityId?: string;
  linkedEntityType?: "leave_request" | "service_request" | "onboarding" | "offer";
}

export type OnboardingStatus = "Pre-boarding" | "Day 1 Ready" | "In Progress" | "Completed";

export interface OnboardingRecord {
  id: string;
  candidateId?: string;
  employeeName: string;
  roleTitle: string;
  department: DepartmentName;
  startDate: string;
  buddyName: string;
  status: OnboardingStatus;
  checklistCompleted: number;
  checklistTotal: number;
  sourceOfferId?: string;
  isDemoHandoff: boolean;
}

export interface OffboardingRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: DepartmentName;
  lastWorkingDay: string;
  status: "Scheduled" | "Checklist Active" | "Completed";
  checklistCompleted: number;
  checklistTotal: number;
}

export type KnowledgeVisibility = "employee" | "hr";

export type KnowledgeCategory =
  "HR Policy" | "Handbook" | "Benefits" | "Recruitment Guidelines" | "Operations SOP";

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: KnowledgeCategory;
  visibility: KnowledgeVisibility;
  version: string;
  updatedAt: string;
  summary: string;
  content: string;
  tags: string[];
}
