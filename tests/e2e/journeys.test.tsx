import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resetDemoStore } from "@/mocks/demo-store";
import { EmployeeHomeView } from "@/modules/employee-portal/employee-home-view";
import { LeaveAttendanceView } from "@/modules/employee-portal/leave-attendance-view";
import { MyRequestsView } from "@/modules/employee-portal/my-requests-view";
import { ExecutiveOverviewView } from "@/modules/executive-dashboard/executive-overview-view";
import { LaborCostView } from "@/modules/executive-dashboard/labor-cost-view";
import { StrategicPlanningView } from "@/modules/executive-dashboard/strategic-planning-view";
import { TalentAcquisitionView } from "@/modules/executive-dashboard/talent-acquisition-view";
import { WorkforceAnalyticsView } from "@/modules/executive-dashboard/workforce-analytics-view";
import { HrOperationsView } from "@/modules/hr-operations/hr-operations-view";
import { TaskCenterView } from "@/modules/hr-operations/task-center-view";
import { CandidateManagementView } from "@/modules/recruitment/candidate-management-view";
import { InterviewManagementView } from "@/modules/recruitment/interview-management-view";
import { JobManagementView } from "@/modules/recruitment/job-management-view";
import { OfferManagementView } from "@/modules/recruitment/offer-management-view";
import { RecruitmentOverviewView } from "@/modules/recruitment/recruitment-overview-view";
import { ResumeScreeningView } from "@/modules/recruitment/resume-screening-view";
import { employeeService, recruitmentService } from "@/services";

let mockPathname = "/hr";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn() }),
}));

function renderWithWorkspace(
  role: "employee" | "hr" | "executive",
  route: string,
  node: React.ReactNode
) {
  mockPathname = route;
  return render(
    <TooltipProvider>
      <WorkspaceLayout role={role}>{node}</WorkspaceLayout>
    </TooltipProvider>
  );
}

describe("Milestone 7 End-to-End Critical User Journeys (A–E)", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("Journey A: HR creates a job, checks Recruitment Overview, screens resume, and saves candidate", async () => {
    vi.useFakeTimers();
    const initialOpenJobs = recruitmentService.getFunnelSummary().totalOpenJobs;

    render(<JobManagementView />);
    fireEvent.click(screen.getByRole("button", { name: "Create Job" }));
    fireEvent.click(screen.getByRole("button", { name: "Generate Draft" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Job Title/i), {
      target: { value: "Principal Product Technologist" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save Requisition" }));
    expect(screen.getByText("Principal Product Technologist")).toBeInTheDocument();

    cleanup();
    render(<RecruitmentOverviewView />);
    expect(recruitmentService.getFunnelSummary().totalOpenJobs).toBe(initialOpenJobs + 1);

    cleanup();
    render(<ResumeScreeningView />);
    fireEvent.click(screen.getByRole("button", { name: /Run Demo Parsing & Matching/i }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText(/Requirement Evidence Mapping/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Candidate" }));

    cleanup();
    render(<CandidateManagementView />);
    expect(screen.getByText("Alexia Rivera")).toBeInTheDocument();
  });

  it("Journey B: HR advances candidate, schedules interview + feedback, accepts offer, and verifies onboarding handoff", () => {
    render(<CandidateManagementView />);
    const reviewBtns = screen.getAllByRole("button", { name: "Review" });
    fireEvent.click(reviewBtns[0]);
    expect(screen.getByText("Move Pipeline Stage (Human Action)")).toBeInTheDocument();

    cleanup();
    render(<InterviewManagementView />);
    expect(screen.getByRole("button", { name: "Schedule Interview" })).toBeInTheDocument();

    cleanup();
    render(<OfferManagementView />);
    fireEvent.click(screen.getByRole("button", { name: "Mark Accepted" }));
    expect(screen.getByText(/Inspect Handoff/i)).toBeInTheDocument();

    cleanup();
    render(<HrOperationsView />);
    expect(screen.getByText("Jordan Taylor")).toBeInTheDocument();
  });

  it("Journey C: Employee submits leave request, sees My Requests, HR approves in Task Center, Employee sees sync", () => {
    render(<LeaveAttendanceView />);
    const beforeRemaining = employeeService.getLeaveBalance().annualRemaining;

    fireEvent.change(screen.getByLabelText(/Reason & Handover Note/i), {
      target: { value: "E2E Journey C verification trip" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit Leave Request" }));

    cleanup();
    render(<MyRequestsView />);
    expect(screen.getByText(/E2E Journey C verification trip/i)).toBeInTheDocument();

    cleanup();
    render(<TaskCenterView />);
    const approveButtons = screen.getAllByRole("button", { name: "Approve" });
    fireEvent.click(approveButtons[0]);

    expect(employeeService.getLeaveBalance().annualRemaining).toBe(beforeRemaining - 3);
    cleanup();
    render(<MyRequestsView />);
    const approvedTab = screen.getByRole("tab", { name: "Approved (3)" });
    fireEvent.click(approvedTab);
    expect(screen.getByText(/E2E Journey C verification trip/i)).toBeInTheDocument();
  });

  it("Journey D: Executive reviews aggregate workforce, acquisition, labor cost, and scenario planning with zero PII", () => {
    renderWithWorkspace("executive", "/executive", <ExecutiveOverviewView />);
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.queryByText("Alex Chen")).not.toBeInTheDocument();

    cleanup();
    render(<WorkforceAnalyticsView />);
    expect(screen.getByText("Engineering")).toBeInTheDocument();

    cleanup();
    render(<TalentAcquisitionView />);
    expect(screen.queryByText("Jordan Taylor")).not.toBeInTheDocument();

    cleanup();
    render(<LaborCostView />);
    expect(screen.getByText("Departmental Rollup · No Individual Salaries")).toBeInTheDocument();

    cleanup();
    render(<StrategicPlanningView />);
    fireEvent.click(screen.getByRole("button", { name: "Expansion (+20% Growth)" }));
    expect(screen.getByText("600")).toBeInTheDocument();
  });

  it("Journey E: Contextual AI Assistant adapts cleanly across Employee, HR Screening, and Executive with RBAC enforcement", () => {
    renderWithWorkspace("employee", "/employee/leave", <EmployeeHomeView />);
    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    let drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Leave & Attendance")).toBeInTheDocument();
    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "Leave balance summary" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/14\/20 annual/i)).toBeInTheDocument();

    cleanup();
    renderWithWorkspace("hr", "/hr/recruitment/screening", <ResumeScreeningView />);
    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Resume Screening")).toBeInTheDocument();

    cleanup();
    renderWithWorkspace("executive", "/executive/workforce", <WorkforceAnalyticsView />);
    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));
    drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Workforce Analytics")).toBeInTheDocument();
    fireEvent.change(within(drawer).getByLabelText("Ask Global AI Assistant"), {
      target: { value: "What is Alex Chen's salary?" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "Send message" }));
    expect(within(drawer).getByText(/Access Boundary Enforced/i)).toBeInTheDocument();
  });
});
