"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { GlobalAssistantDrawer } from "@/components/assistant/global-assistant-drawer";
import { WorkspaceHeader } from "@/components/layout/workspace-header";
import { WorkspaceSidebar } from "@/components/layout/workspace-sidebar";
import { type WorkspaceRole } from "@/config/navigation";

interface WorkspaceShellContextValue {
  role: WorkspaceRole;
  openAssistant: () => void;
}

const WorkspaceShellContext = React.createContext<WorkspaceShellContextValue | null>(null);

export function useWorkspaceShell() {
  const ctx = React.useContext(WorkspaceShellContext);
  if (!ctx) {
    throw new Error("useWorkspaceShell must be used inside WorkspaceLayout");
  }
  return ctx;
}

export interface WorkspaceLayoutProps {
  role: WorkspaceRole;
  children: React.ReactNode;
}

export function WorkspaceLayout({ role, children }: WorkspaceLayoutProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [assistantOpen, setAssistantOpen] = React.useState(false);

  const contextValue = React.useMemo<WorkspaceShellContextValue>(
    () => ({
      role,
      openAssistant: () => setAssistantOpen(true),
    }),
    [role]
  );

  return (
    <WorkspaceShellContext.Provider value={contextValue}>
      <div className="flex min-h-screen w-full bg-background text-text-primary">
        <WorkspaceSidebar
          role={role}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onMobileOpenChange={setMobileMenuOpen}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <WorkspaceHeader
            role={role}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenAssistant={() => setAssistantOpen(true)}
          />

          <main className="flex-1 hids-page-container">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">{children}</div>
          </main>
        </div>

        <GlobalAssistantDrawer
          open={assistantOpen}
          onOpenChange={setAssistantOpen}
          role={role}
          pathname={pathname}
        />
      </div>
    </WorkspaceShellContext.Provider>
  );
}
