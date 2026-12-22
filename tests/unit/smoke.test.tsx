import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

describe("Stage 1 platform baseline", () => {
  it("merges Tailwind classes via cn helper", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("renders starter page with HIDS badge and Design System link", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "HR Intelligence — Unified AI HR Platform",
      })
    ).toBeInTheDocument();
    expect(screen.getByText("Stage 1 — Design System Ready")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Design System Preview/i })).toHaveAttribute(
      "href",
      "/design-system"
    );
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
