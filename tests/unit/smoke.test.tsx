import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

describe("Milestone 0 baseline", () => {
  it("merges Tailwind classes via cn helper", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("renders starter page with platform heading and Milestone 0 badge", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "HR Intelligence — Unified AI HR Platform",
      })
    ).toBeInTheDocument();
    expect(screen.getByText("Milestone 0 Baseline")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Workspaces Coming in Milestone 1" })).toBeDisabled();
  });

  it("renders base shadcn/ui primitives", () => {
    render(
      <div>
        <Badge>HIDS</Badge>
        <Button type="button">Action</Button>
      </div>
    );

    expect(screen.getByText("HIDS")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Action" })).toBeEnabled();
  });
});
