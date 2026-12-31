import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resetDemoStore } from "@/mocks/demo-store";
import { ExecutiveOverviewView } from "@/modules/executive-dashboard/executive-overview-view";
import { ExecutiveReportsView } from "@/modules/executive-dashboard/executive-reports-view";
import { LaborCostView } from "@/modules/executive-dashboard/labor-cost-view";
import { PeopleCultureView } from "@/modules/executive-dashboard/people-culture-view";
import { StrategicPlanningView } from "@/modules/executive-dashboard/strategic-planning-view";
import { TalentAcquisitionView } from "@/modules/executive-dashboard/talent-acquisition-view";
import { TalentSkillsView } from "@/modules/executive-dashboard/talent-skills-view";
import { WorkforceAnalyticsView } from "@/modules/executive-dashboard/workforce-analytics-view";
import { analyticsService } from "@/services";

let mockPathname = "/executive";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn() }),
}));

function renderExecutiveShell(route: string, node: React.ReactNode) {
  mockPathname = route;
  return render(
    <TooltipProvider>
      <WorkspaceLayout role="executive">{node}</WorkspaceLayout>
    </TooltipProvider>
  );
}

describe("Milestone 5 Executive Dashboard (Aggregate-First & Journey D)", () => {
  beforeEach(() => {
    resetDemoStore();
    mockPathname = "/executive";
  });

  it("renders Executive Overview with live aggregate KPIs, zero PII, and aggregate-first Assistant", () => {
    renderExecutiveShell("/executive", <ExecutiveOverviewView />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Executive Overview" })
    ).toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByText("Aggregate-Only · No Individual PII")).toBeInTheDocument();
    expect(screen.queryByText("Alex Chen")).not.toBeInTheDocument();
    expect(screen.queryByText("Jordan Taylor")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ask Executive Assistant" }));
    const drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Page: Executive Overview")).toBeInTheDocument();

    fireEvent.click(
      within(drawer).getByRole("button", {
        name: "Summarize key workforce health indicators this quarter",
      })
    );
    expect(within(drawer).getByText(/\[Demo Preview · Aggregate-First\]/i)).toBeInTheDocument();
    expect(within(drawer).getByText(/500 total employees/i)).toBeInTheDocument();
  });

  it("supports department and period comparisons on Workforce Analytics without individual PII", () => {
    render(<WorkforceAnalyticsView />);

    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(screen.queryByText(/hr-agent\.demo/i)).not.toBeInTheDocument();
  });

  it("displays Recruitment funnel aggregates on Talent Acquisition and hides candidate PII", () => {
    render(<TalentAcquisitionView />);

    const funnel = analyticsService.getRecruitmentFunnel();
    expect(
      screen.getByRole("heading", { level: 1, name: "Talent Acquisition" })
    ).toBeInTheDocument();
    expect(screen.getByText(`${funnel.avgTimeToFillDays} days`)).toBeInTheDocument();
    expect(screen.queryByText("Jordan Taylor")).not.toBeInTheDocument();
    expect(screen.queryByText("Priya Nair")).not.toBeInTheDocument();
  });

  it("renders aggregate-only Talent & Skills, People & Culture, and Labor Cost views", () => {
    render(<TalentSkillsView />);
    expect(screen.getByText("Aggregate-Only · No Individual Ratings")).toBeInTheDocument();
    expect(screen.getByText("Exceeds Band Share")).toBeInTheDocument();

    cleanup();
    render(<PeopleCultureView />);
    expect(screen.getByText("Engagement Score")).toBeInTheDocument();
    expect(screen.getByText("Aggregate-Only · No Individual PII")).toBeInTheDocument();

    cleanup();
    render(<LaborCostView />);
    expect(screen.getByText("Departmental Rollup · No Individual Salaries")).toBeInTheDocument();
    expect(screen.getAllByText("Avg Cost / Employee").length).toBeGreaterThan(0);
  });

  it("models headcount growth scenarios on Strategic Planning with scenario disclaimer", () => {
    render(<StrategicPlanningView />);

    expect(screen.getByText("Scenario / Demo Modelling")).toBeInTheDocument();
    expect(screen.getByText("540")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Expansion (+20% Growth)" }));
    expect(screen.getByText("600")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Target Headcount Growth/i), {
      target: { value: "10" },
    });
    expect(screen.getByText("550")).toBeInTheDocument();
  });

  it("opens sanitized aggregate Report Preview drawer on Executive Reports", () => {
    render(<ExecutiveReportsView />);

    const previewButtons = screen.getAllByRole("button", { name: "Preview Report" });
    fireEvent.click(previewButtons[0]);
    expect(screen.getByText("Aggregate Preview")).toBeInTheDocument();
    expect(screen.getByText(/Departmental Snapshot \(Sanitized\)/i)).toBeInTheDocument();
  });
});
