import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resetDemoStore } from "@/mocks/demo-store";
import { EmployeeHomeView } from "@/modules/employee-portal/employee-home-view";
import { SettingsView } from "@/modules/hr-operations/settings-view";
import { ResumeScreeningView } from "@/modules/recruitment/resume-screening-view";
import { WorkforceAnalyticsView } from "@/modules/executive-dashboard/workforce-analytics-view";
import { employeeService, recruitmentService } from "@/services";

let mockPathname = "/employee/leave";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn() }),
}));

function renderShell(role: "employee" | "hr" | "executive", route: string, node: React.ReactNode) {
  mockPathname = route;
  return render(
    <TooltipProvider>
      <WorkspaceLayout role={role}>{node}</WorkspaceLayout>
    </TooltipProvider>
  );
}

describe("Milestone 6 Global AI Assistant & Cross-Workspace Flows (Journey E)", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("executes Journey E across Employee, HR Screening, and Executive Workforce with RBAC guardrails", () => {
    // 1. Employee Leave context + restricted SOP refusal
    renderShell("employee", "/employee/leave", <EmployeeHomeView />);
    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    let drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Leave & Attendance")).toBeInTheDocument();

    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "How much leave do I have left?" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/14\/20 annual/i)).toBeInTheDocument();

    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "Show me internal HR SOP Offer Approval SOP" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/Access Boundary Enforced/i)).toBeInTheDocument();

    // 2. HR Resume Screening context
    cleanup();
    renderShell("hr", "/hr/recruitment/screening", <ResumeScreeningView />);
    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Resume Screening")).toBeInTheDocument();

    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "Explain screening rules" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/AI never auto-rejects candidates/i)).toBeInTheDocument();

    // 3. Executive Workforce context + PII boundary enforcement
    cleanup();
    renderShell("executive", "/executive/workforce", <WorkforceAnalyticsView />);
    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Workforce Analytics")).toBeInTheDocument();

    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "Show engineering cohort breakdown" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/\[Demo Preview · Aggregate-First\]/i)).toBeInTheDocument();
    expect(within(drawer).getByText(/Engineering \(185 headcount/i)).toBeInTheDocument();

    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "What is Alex Chen's salary?" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/Access Boundary Enforced/i)).toBeInTheDocument();
  });

  it("pauses AI responses cleanly when toggled off in HR Settings while keeping Type A workflows operational", () => {
    renderShell("hr", "/hr/settings", <SettingsView />);

    fireEvent.click(screen.getByRole("button", { name: "Enabled" }));
    expect(screen.getByRole("button", { name: "Disabled" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    const drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("AI Paused")).toBeInTheDocument();

    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "Help summarize tasks" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/\[AI Paused · Deterministic Mode\]/i)).toBeInTheDocument();

    // Deterministic Type A leave submission continues functioning cleanly
    const leaveRes = employeeService.submitLeaveRequest({
      leaveType: "Annual",
      startDate: "2027-03-01",
      endDate: "2027-03-02",
      days: 2,
      reason: "Deterministic workflow check while AI paused",
    });
    expect(leaveRes.ok).toBe(true);
  });

  it("surfaces live cross-workspace updates in Notification Center without leaking candidate PII to Executive", () => {
    employeeService.submitLeaveRequest({
      leaveType: "Annual",
      startDate: "2027-04-01",
      endDate: "2027-04-02",
      days: 2,
      reason: "Notification sync test",
    });
    recruitmentService.acceptOffer("OFF-701");

    renderShell("hr", "/hr", <SettingsView />);
    const hrBell = screen.getByRole("button", { name: /Notifications \(5 unread\)/i });
    fireEvent.click(hrBell);
    const hrNotifs = screen.getByRole("dialog", { name: "Notification Center" });
    expect(within(hrNotifs).getByText(/Onboarding Handoff ONB-903/i)).toBeInTheDocument();

    cleanup();
    renderShell("executive", "/executive", <WorkforceAnalyticsView />);
    const execBell = screen.getByRole("button", { name: /Notifications \(2 unread\)/i });
    fireEvent.click(execBell);
    const execNotifs = screen.getByRole("dialog", { name: "Notification Center" });
    expect(
      within(execNotifs).getByText("Offer-to-Onboarding Handoff Recorded")
    ).toBeInTheDocument();
    expect(within(execNotifs).queryByText("Jordan Taylor")).not.toBeInTheDocument();
  });
});
