import { WorkspaceLayout } from "@/components/layout/workspace-layout";

export default function EmployeeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <WorkspaceLayout role="employee">{children}</WorkspaceLayout>;
}
