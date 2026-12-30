import { WorkspaceLayout } from "@/components/layout/workspace-layout";

export default function HrLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <WorkspaceLayout role="hr">{children}</WorkspaceLayout>;
}
