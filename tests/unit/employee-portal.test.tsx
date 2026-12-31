import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resetDemoStore } from "@/mocks/demo-store";
import { CompanyKnowledgeView } from "@/modules/employee-portal/company-knowledge-view";
import { EmployeeHomeView } from "@/modules/employee-portal/employee-home-view";
import { HrServicesView } from "@/modules/employee-portal/hr-services-view";
import { LearningDevelopmentView } from "@/modules/employee-portal/learning-development-view";
import { LeaveAttendanceView } from "@/modules/employee-portal/leave-attendance-view";
import { MyProfileView } from "@/modules/employee-portal/my-profile-view";
import { MyRequestsView } from "@/modules/employee-portal/my-requests-view";
import { PayrollBenefitsView } from "@/modules/employee-portal/payroll-benefits-view";
import { TaskCenterView } from "@/modules/hr-operations/task-center-view";
import { employeeService } from "@/services";

let mockPathname = "/employee";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn() }),
}));

function renderEmployeeShell(route: string, node: React.ReactNode) {
  mockPathname = route;
  return render(
    <TooltipProvider>
      <WorkspaceLayout role="employee">{node}</WorkspaceLayout>
    </TooltipProvider>
  );
}

describe("Milestone 4 Employee Portal modules & Journey C", () => {
  beforeEach(() => {
    resetDemoStore();
    mockPathname = "/employee";
  });

  it("renders Employee Home and connects Global AI Assistant to live Employee context", () => {
    renderEmployeeShell("/employee", <EmployeeHomeView />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Welcome back, Alex Chen/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Self-Service Shortcuts/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ask Employee Assistant" }));
    const drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Employee Home")).toBeInTheDocument();

    fireEvent.click(
      within(drawer).getByRole("button", {
        name: "Summarize my upcoming HR tasks and recent requests",
      })
    );
    expect(within(drawer).getByText(/\[Demo AI · Employee Self-Service\]/i)).toBeInTheDocument();
    expect(within(drawer).getByText(/Hello Alex Chen/i)).toBeInTheDocument();
  });

  it("updates editable demo fields on My Profile with validation", () => {
    render(<MyProfileView />);

    const locationInput = screen.getByLabelText(/Work Location/i);
    fireEvent.change(locationInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Demo Changes" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/required/i);

    fireEvent.change(locationInput, { target: { value: "Seattle Hybrid" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Demo Changes" }));
    expect(employeeService.getCurrentEmployee().location).toBe("Seattle Hybrid");
  });

  it("executes Journey C: Employee leave request -> My Requests -> HR Task Center approval -> Employee status & balance sync", () => {
    render(<LeaveAttendanceView />);
    const initialAnnualRemaining = employeeService.getLeaveBalance().annualRemaining;

    // Missing reason validation
    fireEvent.click(screen.getByRole("button", { name: "Submit Leave Request" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/reason/i);

    // Valid leave application (3 days)
    fireEvent.change(screen.getByLabelText(/Reason & Handover Note/i), {
      target: { value: "Annual spring travel with design coverage" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit Leave Request" }));
    expect(screen.getByText(/Submitted LR-/i)).toBeInTheDocument();

    // Confirm request appears in My Requests as Pending
    cleanup();
    render(<MyRequestsView />);
    expect(screen.getByText(/Annual spring travel with design coverage/i)).toBeInTheDocument();

    // Switch to HR Workspace -> Task Center and approve the new leave task
    cleanup();
    render(<TaskCenterView />);
    expect(screen.getByText(/Review Leave Request: Alex Chen \(3d Annual\)/i)).toBeInTheDocument();
    const approveButtons = screen.getAllByRole("button", { name: "Approve" });
    fireEvent.click(approveButtons[0]);

    // Confirm Employee balance updated and status synced to Approved
    expect(employeeService.getLeaveBalance().annualRemaining).toBe(initialAnnualRemaining - 3);
    cleanup();
    render(<MyRequestsView />);
    const approvedTab = screen.getByRole("tab", { name: "Approved (3)" });
    expect(approvedTab).toBeInTheDocument();
    fireEvent.click(approvedTab);
    expect(screen.getByText(/Annual spring travel with design coverage/i)).toBeInTheDocument();
  });

  it("submits HR Service requests cleanly and routes them to My Requests", () => {
    render(<HrServicesView />);

    fireEvent.click(screen.getByRole("button", { name: /Verification Letter/i }));
    fireEvent.click(screen.getByRole("button", { name: "Submit HR Service Ticket" }));
    expect(screen.getByText(/Ticket SR-/i)).toBeInTheDocument();

    cleanup();
    render(<MyRequestsView />);
    expect(screen.getByText("Employment & Income Verification Letter")).toBeInTheDocument();
  });

  it("labels Payroll & Benefits clearly as demo-only and opens Payslip Drawer", () => {
    render(<PayrollBenefitsView />);

    expect(screen.getByText(/Demo-Only Payroll & Compensation Notice/i)).toBeInTheDocument();
    const inspectBtns = screen.getAllByRole("button", { name: "Inspect" });
    fireEvent.click(inspectBtns[0]);
    expect(screen.getByText("Demo-Only Statement")).toBeInTheDocument();
    expect(screen.getByText(/Gross Monthly Base \(Synthetic\)/i)).toBeInTheDocument();
  });

  it("updates Learning & Development course progress and filters Employee-only Company Knowledge", () => {
    render(<LearningDevelopmentView />);

    const completeButtons = screen.getAllByRole("button", { name: "Mark Completed" });
    const countBefore = completeButtons.length;
    fireEvent.click(completeButtons[0]);
    expect(screen.getAllByRole("button", { name: "Mark Completed" }).length).toBe(countBefore - 1);

    cleanup();
    render(<CompanyKnowledgeView />);
    expect(screen.getByText("Hybrid Work & Core Collaboration Hours Policy")).toBeInTheDocument();
    expect(
      screen.queryByText("Structured Interview & Fair Hiring Guidelines")
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Offer Approval & Onboarding Handoff SOP")).not.toBeInTheDocument();
  });
});
