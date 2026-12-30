import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceLayout } from "@/components/layout/workspace-layout";
import { WorkspacePreviewPage } from "@/components/layout/workspace-preview-page";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ROUTE_METADATA, getAllRoutesForRole } from "@/config/navigation";

let mockPathname = "/employee";
const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({
    push: mockPush,
  }),
}));

function renderWithShell(role: "employee" | "hr" | "executive", route: string) {
  mockPathname = route;
  return render(
    <TooltipProvider>
      <WorkspaceLayout role={role}>
        <WorkspacePreviewPage role={role} route={route} />
      </WorkspaceLayout>
    </TooltipProvider>
  );
}

describe("Stage 2 Application Shell & Role-based Navigation", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("defines complete route inventory across all three workspaces", () => {
    expect(getAllRoutesForRole("employee")).toHaveLength(8);
    expect(getAllRoutesForRole("hr")).toHaveLength(14);
    expect(getAllRoutesForRole("executive")).toHaveLength(8);
    expect(Object.keys(ROUTE_METADATA)).toHaveLength(30);
  });

  it("renders Employee navigation, active menu item, and breadcrumb", () => {
    renderWithShell("employee", "/employee/leave");

    expect(
      screen.getByRole("navigation", { name: "Employee Portal Navigation" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Leave & Attendance" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent(
      "Leave & Attendance"
    );
  });

  it("renders HR Recruitment nested navigation and supports sidebar collapse", () => {
    const { container } = renderWithShell("hr", "/hr/recruitment/screening");

    expect(screen.getByRole("link", { name: "Resume Screening" })).toHaveAttribute(
      "aria-current",
      "page"
    );

    const aside = container.querySelector('[data-slot="workspace-sidebar"]');
    expect(aside).toHaveAttribute("data-collapsed", "false");

    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(aside).toHaveAttribute("data-collapsed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(aside).toHaveAttribute("data-collapsed", "false");
  });

  it("opens Notification Center and marks notifications as read", () => {
    renderWithShell("hr", "/hr");

    const bellButton = screen.getByRole("button", { name: /Notifications \(2 unread\)/i });
    fireEvent.click(bellButton);
    expect(screen.getByRole("dialog", { name: "Notification Center" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(screen.getByRole("button", { name: /Notifications \(0 unread\)/i })).toBeInTheDocument();
  });

  it("opens Global AI Assistant with Executive aggregate-first context and replies", () => {
    renderWithShell("executive", "/executive/workforce");

    fireEvent.click(screen.getByRole("button", { name: "Open Global AI Assistant" }));

    const drawer = screen.getByRole("dialog");
    expect(within(drawer).getByText("Global AI Assistant")).toBeInTheDocument();
    expect(within(drawer).getByText("Page: Workforce Analytics")).toBeInTheDocument();
    expect(
      within(drawer).getByText(/^Aggregate-first · Individual PII & payslips restricted$/i)
    ).toBeInTheDocument();

    fireEvent.click(
      within(drawer).getByRole("button", {
        name: "Compare Engineering and Sales headcount growth over the past year",
      })
    );
    expect(within(drawer).getByText(/\[Demo Preview · Aggregate-First\]/i)).toBeInTheDocument();
  });
});
