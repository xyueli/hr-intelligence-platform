import { WorkspaceLayout } from "@/components/layout/workspace-layout";

export default function ExecutiveLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <WorkspaceLayout role="executive">{children}</WorkspaceLayout>;
}
