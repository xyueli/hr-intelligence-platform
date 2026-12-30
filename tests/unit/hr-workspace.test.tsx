import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resetDemoStore } from "@/mocks/demo-store";
import { EmployeeDirectoryView } from "@/modules/employee-management/employee-directory-view";
import { HrOverviewView } from "@/modules/hr-operations/hr-overview-view";
import { HrOperationsView } from "@/modules/hr-operations/hr-operations-view";
import { KnowledgeBaseView } from "@/modules/hr-operations/knowledge-base-view";
import { TaskCenterView } from "@/modules/hr-operations/task-center-view";
import { CandidateManagementView } from "@/modules/recruitment/candidate-management-view";
import { JobManagementView } from "@/modules/recruitment/job-management-view";
import { OfferManagementView } from "@/modules/recruitment/offer-management-view";
import { ResumeScreeningView } from "@/modules/recruitment/resume-screening-view";

vi.mock("next/navigation", () => ({
  usePathname: () => "/hr",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderHrPage(node: React.ReactNode) {
  return render(
    <TooltipProvider>
      <WorkspaceLayout role="hr">{node}</WorkspaceLayout>
    </TooltipProvider>
  );
}

describe("Milestone 3 HR Workspace modules", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("renders HR Overview with deterministic 500 workforce KPI and completes a pending task", () => {
    renderHrPage(<HrOverviewView />);

    expect(
      screen.getByRole("heading", { level: 1, name: "HR Workspace Overview" })
    ).toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();

    const completeButtons = screen.getAllByRole("button", { name: "Complete" });
    expect(completeButtons.length).toBeGreaterThan(0);
    fireEvent.click(completeButtons[0]);
    expect(screen.getAllByRole("button", { name: "Complete" }).length).toBe(
      completeButtons.length - 1
    );
  });

  it("supports Employee Directory search and profile drawer", () => {
    render(<EmployeeDirectoryView />);

    expect(screen.getByText(/Showing 1–15 of 500 employees/i)).toBeInTheDocument();
    const viewButtons = screen.getAllByRole("button", { name: "View Profile" });
    fireEvent.click(viewButtons[0]);
    expect(screen.getByText(/Base Band \(HR View\)/i)).toBeInTheDocument();
  });

  it("validates Job creation, generates AI draft, and saves a new requisition", () => {
    render(<JobManagementView />);

    fireEvent.click(screen.getByRole("button", { name: "Create Job" }));
    fireEvent.click(screen.getByRole("button", { name: "Save Requisition" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/required/i);

    fireEvent.click(screen.getByRole("button", { name: "Generate Draft" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/^Job Title/i), {
      target: { value: "Principal Design Technologist" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save Requisition" }));

    expect(screen.getByText("Principal Design Technologist")).toBeInTheDocument();
  });

  it("validates resume upload, runs evidence matching, and saves candidate to Candidate Management", async () => {
    vi.useFakeTimers();
    render(<ResumeScreeningView />);

    const fileInput = screen.getByLabelText(/Choose \.pdf, \.docx, \.txt, or \.md file/i);
    const badFile = new File(["binary"], "malware.exe", { type: "application/octet-stream" });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(screen.getByRole("alert")).toHaveTextContent(/Unsupported file type/i);

    fireEvent.click(screen.getByRole("button", { name: /Run Demo Parsing & Matching/i }));
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText(/Requirement Evidence Mapping/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Candidate" }));
    expect(screen.getByText(/Saved to Candidate Management/i)).toBeInTheDocument();

    cleanup();
    render(<CandidateManagementView />);
    expect(screen.getByText("Alexia Rivera")).toBeInTheDocument();
  });

  it("accepts simulated offer and surfaces onboarding handoff in HR Operations", () => {
    render(<OfferManagementView />);

    fireEvent.click(screen.getByRole("button", { name: "Mark Accepted" }));
    expect(screen.getByText(/Inspect Handoff/i)).toBeInTheDocument();

    cleanup();
    render(<HrOperationsView />);
    expect(screen.getByText("Jordan Taylor")).toBeInTheDocument();
  });

  it("reviews tasks in Task Center and filters/reads Knowledge Base documents", () => {
    render(<TaskCenterView />);
    const approveBtns = screen.getAllByRole("button", { name: "Approve" });
    fireEvent.click(approveBtns[0]);

    render(<KnowledgeBaseView />);
    expect(screen.getByText("Structured Interview & Fair Hiring Guidelines")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Search Knowledge Base"), {
      target: { value: "Hybrid Work" },
    });
    expect(screen.getByText("Hybrid Work & Core Collaboration Hours Policy")).toBeInTheDocument();
    expect(
      screen.queryByText("Structured Interview & Fair Hiring Guidelines")
    ).not.toBeInTheDocument();
  });
});
