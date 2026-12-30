import { format, isValid, parseISO } from "date-fns";
import type { StatusTone } from "@/types";

export function formatDate(isoDate: string, pattern = "MMM d, yyyy"): string {
  if (!isoDate) return "—";
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return isoDate;
  return format(parsed, pattern);
}

export function formatCurrencyUsd(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(amount);
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "0%";
  return `${value.toFixed(decimals)}%`;
}

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-US").format(value);
}

const STATUS_TONE_MAP: Record<string, StatusTone> = {
  // Positive / Completed
  Active: "success",
  Approved: "success",
  Accepted: "success",
  Completed: "success",
  Open: "success",
  Hired: "success",
  Matched: "success",
  Enrolled: "success",
  "Day 1 Ready": "success",
  "Strong Alignment": "success",
  "Strong Hire": "success",
  Hire: "success",

  // Attention / Pending / In Progress
  Pending: "warning",
  "Pending Approval": "warning",
  "In Review": "warning",
  "In Progress": "info",
  Onboarding: "info",
  "Pre-boarding": "info",
  "On Leave": "warning",
  Screening: "info",
  Interview: "info",
  Scheduled: "info",
  Offer: "ai",
  Partial: "warning",
  "Moderate Alignment": "warning",
  Mixed: "warning",
  Paused: "warning",
  Eligible: "info",
  "Checklist Active": "info",

  // Negative / Rejected
  Rejected: "danger",
  Declined: "danger",
  Withdrawn: "neutral",
  Closed: "neutral",
  Exited: "neutral",
  Offboarding: "warning",
  Cancelled: "danger",
  "No Hire": "danger",
  "No Evidence Found": "warning",
  "Needs Review": "warning",

  // Neutral / Draft
  Draft: "neutral",
  Applied: "neutral",
  "Not Started": "neutral",
};

export function getStatusTone(status: string): StatusTone {
  return STATUS_TONE_MAP[status] ?? "neutral";
}

export function formatStatusLabel(status: string): string {
  return status.trim() || "Unknown";
}
