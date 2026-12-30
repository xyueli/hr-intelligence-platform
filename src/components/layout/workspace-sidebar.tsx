"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AwardIcon,
  BarChart3Icon,
  BookOpenIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CompassIcon,
  DollarSignIcon,
  FileTextIcon,
  GraduationCapIcon,
  HeadphonesIcon,
  HeartHandshakeIcon,
  HomeIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  PaletteIcon,
  SettingsIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
  WorkflowIcon,
} from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ROLE_CONFIGS,
  WORKSPACE_NAV_GROUPS,
  type NavIconName,
  type NavItemConfig,
  type WorkspaceRole,
} from "@/config/navigation";
import { cn } from "@/lib/utils";

const iconMap: Record<NavIconName, React.ComponentType<{ className?: string }>> = {
  home: HomeIcon,
  user: UserIcon,
  calendar: CalendarIcon,
  wallet: WalletIcon,
  headphones: HeadphonesIcon,
  "graduation-cap": GraduationCapIcon,
  inbox: InboxIcon,
  "book-open": BookOpenIcon,
  "layout-dashboard": LayoutDashboardIcon,
  users: UsersIcon,
  briefcase: BriefcaseIcon,
  workflow: WorkflowIcon,
  award: AwardIcon,
  "bar-chart": BarChart3Icon,
  "check-square": CheckSquareIcon,
  library: LibraryIcon,
  settings: SettingsIcon,
  "trending-up": TrendingUpIcon,
  target: TargetIcon,
  "heart-handshake": HeartHandshakeIcon,
  "dollar-sign": DollarSignIcon,
  compass: CompassIcon,
  "file-text": FileTextIcon,
};

export interface WorkspaceSidebarProps {
  role: WorkspaceRole;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

function isExactOrParentActive(pathname: string, item: NavItemConfig): boolean {
  if (pathname === item.href) return true;
  if (item.children?.some((child) => pathname === child.href)) return true;
  return false;
}

function SidebarNavContent({
  role,
  collapsed,
  onToggleCollapse,
  onNavigate,
  isMobile = false,
}: {
  role: WorkspaceRole;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const groups = WORKSPACE_NAV_GROUPS[role];
  const roleConfig = ROLE_CONFIGS[role];

  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({
    "hr-recruitment": true,
  });

  const toggleSubNav = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex h-full flex-col bg-surface text-text-primary">
      {/* Brand Header (64px aligned with WorkspaceHeader) */}
      {!isMobile && (
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-border px-4",
            collapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <Link
            href={roleConfig.defaultRoute}
            onClick={onNavigate}
            className="flex min-w-0 items-center gap-2.5 focus-visible:outline-none"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
              <SparklesIcon className="size-4" aria-hidden="true" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate font-heading text-sm font-semibold text-text-primary">
                  HR Intelligence
                </div>
                <div className="truncate text-[11px] text-text-secondary">{roleConfig.label}</div>
              </div>
            )}
          </Link>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label={`${roleConfig.label} Navigation`}
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              {!collapsed && (
                <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
                  {group.label}
                </div>
              )}

              {group.items.map((item) => {
                const Icon = iconMap[item.icon];
                const hasChildren = Boolean(item.children?.length);
                const isActive = isExactOrParentActive(pathname, item);
                const isExpanded = Boolean(expandedGroups[item.id]);

                const linkElement = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none",
                      collapsed && "justify-center px-2",
                      isActive
                        ? "bg-primary-light font-medium text-primary"
                        : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {!collapsed && (
                      <>
                        <span className="truncate">{item.label}</span>
                        {item.layerTag && (
                          <span
                            className={cn(
                              "ml-auto rounded px-1.5 py-0.5 text-[10px] font-medium",
                              isActive
                                ? "bg-surface text-primary"
                                : "bg-surface-muted text-text-muted"
                            )}
                          >
                            {item.layerTag}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );

                return (
                  <div key={item.id} className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1">
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger render={linkElement} />
                          <TooltipContent side="right">{item.label}</TooltipContent>
                        </Tooltip>
                      ) : (
                        linkElement
                      )}

                      {hasChildren && !collapsed && (
                        <button
                          type="button"
                          onClick={() => toggleSubNav(item.id)}
                          aria-expanded={isExpanded}
                          aria-label={`Toggle ${item.label} submenu`}
                          className="flex size-7 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                        >
                          <ChevronDownIcon
                            className={cn(
                              "size-4 transition-transform",
                              !isExpanded && "-rotate-90"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>

                    {hasChildren && !collapsed && isExpanded && (
                      <div className="ml-4 flex flex-col gap-0.5 border-l border-border pl-2.5 pt-0.5">
                        {item.children?.map((child) => {
                          const childActive = pathname === child.href;
                          return (
                            <Link
                              key={child.id}
                              href={child.href}
                              onClick={onNavigate}
                              aria-current={childActive ? "page" : undefined}
                              className={cn(
                                "rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none",
                                childActive
                                  ? "bg-primary-light font-medium text-primary"
                                  : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
                              )}
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </nav>

      {/* Footer Actions */}
      <div className="flex shrink-0 flex-col gap-1 border-t border-border p-3">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href="/design-system"
                  onClick={onNavigate}
                  aria-label="Design System Preview"
                  className="flex h-9 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
                >
                  <PaletteIcon className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <TooltipContent side="right">HIDS Design System</TooltipContent>
          </Tooltip>
        ) : (
          <Link
            href="/design-system"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
          >
            <PaletteIcon className="size-4 shrink-0" aria-hidden="true" />
            <span>HIDS Design System</span>
          </Link>
        )}

        {!isMobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? (
              <ChevronRightIcon className="size-4" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeftIcon className="size-4 shrink-0" aria-hidden="true" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function WorkspaceSidebar({
  role,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
}: WorkspaceSidebarProps) {
  const roleConfig = ROLE_CONFIGS[role];

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        data-slot="workspace-sidebar"
        data-collapsed={collapsed}
        className={cn(
          "hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 md:sticky md:top-0 md:flex md:h-screen md:flex-col",
          collapsed ? "md:w-[var(--sidebar-collapsed-width)]" : "md:w-[var(--sidebar-width)]"
        )}
      >
        <SidebarNavContent role={role} collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      {/* Mobile Navigation Drawer */}
      <Drawer open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <DrawerContent side="left" className="w-[280px] max-w-[85vw] p-0">
          <DrawerHeader className="px-4 py-4">
            <DrawerTitle className="flex items-center gap-2 text-sm">
              <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <SparklesIcon className="size-3.5" aria-hidden="true" />
              </span>
              <span>{roleConfig.label}</span>
            </DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto">
            <SidebarNavContent
              role={role}
              collapsed={false}
              isMobile
              onNavigate={() => onMobileOpenChange(false)}
            />
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
