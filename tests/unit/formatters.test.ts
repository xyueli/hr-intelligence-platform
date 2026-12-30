import { describe, expect, it } from "vitest";
import {
  formatCount,
  formatCurrencyUsd,
  formatDate,
  formatPercent,
  formatStatusLabel,
  getStatusTone,
} from "@/lib/formatters";

describe("formatters", () => {
  it("formats ISO dates safely and handles empty/invalid values", () => {
    expect(formatDate("2026-12-22")).toBe("Dec 22, 2026");
    expect(formatDate("")).toBe("—");
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });

  it("formats USD currency in standard and compact forms", () => {
    expect(formatCurrencyUsd(148000)).toBe("$148,000");
    expect(formatCurrencyUsd(29500000, true)).toBe("$29.5M");
    expect(formatCurrencyUsd(Number.NaN)).toBe("$0");
  });

  it("formats percentages and counts", () => {
    expect(formatPercent(84.26)).toBe("84.3%");
    expect(formatPercent(100, 0)).toBe("100%");
    expect(formatCount(12500)).toBe("12,500");
  });

  it("maps domain statuses to semantic HIDS tones", () => {
    expect(getStatusTone("Approved")).toBe("success");
    expect(getStatusTone("Pending")).toBe("warning");
    expect(getStatusTone("Rejected")).toBe("danger");
    expect(getStatusTone("Screening")).toBe("info");
    expect(getStatusTone("Offer")).toBe("ai");
    expect(getStatusTone("UnknownStatus")).toBe("neutral");
    expect(formatStatusLabel("  In Review  ")).toBe("In Review");
  });
});
