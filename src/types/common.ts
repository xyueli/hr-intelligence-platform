export const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Sales",
  "Marketing",
  "Operations",
  "HR",
  "Finance",
] as const;

export type DepartmentName = (typeof DEPARTMENTS)[number];

export type StatusTone = "success" | "warning" | "danger" | "info" | "ai" | "neutral";

export type DataClassification = "Employee-Self" | "HR-Operational" | "Executive-Aggregate";

export interface DemoActionResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  message: string;
  isSimulated: true;
}
