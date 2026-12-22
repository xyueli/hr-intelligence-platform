import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DesignSystemPreview } from "@/components/design-system/design-system-preview";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { TooltipProvider } from "@/components/ui/tooltip";

interface SampleRow {
  id: string;
  name: string;
  count: number;
}

const sampleColumns: DataTableColumn<SampleRow>[] = [
  {
    id: "name",
    header: "Name",
    sortValue: (row) => row.name,
    cell: (row) => row.name,
  },
  {
    id: "count",
    header: "Count",
    align: "right",
    sortValue: (row) => row.count,
    cell: (row) => row.count,
  },
];

const sampleRows: SampleRow[] = [
  { id: "1", name: "Button", count: 5 },
  { id: "2", name: "Drawer", count: 3 },
];

describe("HIDS V1.0 UI components", () => {
  it("supports button disabled and loading states", () => {
    render(
      <div>
        <Button type="button" loading>
          Saving
        </Button>
        <Button type="button" disabled>
          Disabled
        </Button>
      </div>
    );

    expect(screen.getByRole("button", { name: "Saving" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled();
  });

  it("renders FormField label, required indicator, and validation error", () => {
    render(
      <FormField id="field-test" label="Token Name" required error="Token name is required">
        <Input id="field-test" aria-invalid />
      </FormField>
    );

    expect(screen.getByLabelText(/Token Name/)).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Token name is required");
  });

  it("supports interactive KpiCard and accessible StatusIndicator", () => {
    const onSelect = vi.fn();
    render(
      <div>
        <KpiCard
          label="Components"
          value={16}
          trend={{ label: "+4", direction: "up" }}
          onClick={onSelect}
          active
        />
        <StatusIndicator label="Approved" tone="success" />
      </div>
    );

    const cardBtn = screen.getByRole("button", { name: /Components/i });
    expect(cardBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(cardBtn);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Approved")).toBeInTheDocument();
  });

  it("filters DataTable rows, shows empty state, and invokes error retry", () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={sampleColumns}
        data={sampleRows}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search items"
        searchFilter={(row, q) => row.name.toLowerCase().includes(q)}
      />
    );

    expect(screen.getByText("Button")).toBeInTheDocument();
    expect(screen.getByText("Drawer")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search items"), { target: { value: "Drawer" } });
    expect(screen.queryByText("Button")).not.toBeInTheDocument();
    expect(screen.getByText("Drawer")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search items"), { target: { value: "NoMatch" } });
    expect(screen.getByText("No matching records")).toBeInTheDocument();

    rerender(
      <DataTable
        columns={sampleColumns}
        data={sampleRows}
        getRowKey={(row) => row.id}
        error="Network failure"
        onRetry={onRetry}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders DesignSystemPreview and supports interactive controls", () => {
    render(
      <TooltipProvider>
        <DesignSystemPreview />
      </TooltipProvider>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /HIDS V1\.0 Foundation/i })
    ).toBeInTheDocument();

    const primaryBtn = screen.getByRole("button", { name: "Primary (0)" });
    fireEvent.click(primaryBtn);
    expect(screen.getByRole("button", { name: "Primary (1)" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Preview Error State" }));
    expect(screen.getByText("This field is shown in validation error state.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open Dialog" }));
    expect(screen.getByText("Confirm Design Token Change")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    fireEvent.click(screen.getByRole("button", { name: "Open Right Drawer" }));
    expect(screen.getByText("HIDS Right Drawer")).toBeInTheDocument();
  });
});
