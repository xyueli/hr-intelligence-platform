import type { Metadata } from "next";
import { DesignSystemPreview } from "@/components/design-system/design-system-preview";

export const metadata: Metadata = {
  title: "HIDS Design System V1.0 — HR Intelligence",
  description: "Unified Light Mode Design Tokens and interactive base UI component gallery.",
};

export default function DesignSystemPage() {
  return <DesignSystemPreview />;
}
