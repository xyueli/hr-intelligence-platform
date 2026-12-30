"use client";

import * as React from "react";
import Link from "next/link";
import {
  ActivityIcon,
  ArrowLeftIcon,
  BellIcon,
  CheckIcon,
  ComponentIcon,
  InfoIcon,
  LayersIcon,
  MousePointerClickIcon,
  PaletteIcon,
  PanelRightOpenIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TypeIcon,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/sonner";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface ColorTokenItem {
  name: string;
  cssVar: string;
  role: string;
}

const colorGroups: { group: string; items: ColorTokenItem[] }[] = [
  {
    group: "Brand & Interactive",
    items: [
      { name: "Primary", cssVar: "--primary", role: "Primary actions & active links" },
      { name: "Primary Hover", cssVar: "--primary-hover", role: "Button hover / active state" },
      { name: "Primary Light", cssVar: "--primary-light", role: "Active nav & selection tint" },
    ],
  },
  {
    group: "Canvas & Surfaces",
    items: [
      { name: "Background", cssVar: "--background", role: "Page canvas" },
      { name: "Surface", cssVar: "--surface", role: "Cards, drawers & modals" },
      { name: "Surface Muted", cssVar: "--surface-muted", role: "Table headers & subtle wells" },
    ],
  },
  {
    group: "Typography & Borders",
    items: [
      { name: "Text Primary", cssVar: "--text-primary", role: "Headings & primary content" },
      { name: "Text Secondary", cssVar: "--text-secondary", role: "Labels & descriptions" },
      { name: "Text Muted", cssVar: "--text-muted", role: "Placeholders & metadata" },
      { name: "Border", cssVar: "--border", role: "Default dividers & card outlines" },
      { name: "Border Strong", cssVar: "--border-strong", role: "Input & button outlines" },
    ],
  },
  {
    group: "Semantic & AI",
    items: [
      { name: "Success", cssVar: "--success", role: "Approved / healthy state" },
      { name: "Warning", cssVar: "--warning", role: "Pending / attention needed" },
      { name: "Danger", cssVar: "--danger", role: "Rejected / validation error" },
      { name: "Info", cssVar: "--info", role: "Informational / processing" },
      { name: "AI Accent", cssVar: "--ai-accent", role: "AI-assisted indicator" },
      { name: "AI Surface", cssVar: "--ai-surface", role: "Subtle AI panel highlight" },
    ],
  },
];

const spacingTokens = [
  { token: "--space-1", value: "4px" },
  { token: "--space-2", value: "8px" },
  { token: "--space-3", value: "12px" },
  { token: "--space-4", value: "16px" },
  { token: "--space-5", value: "20px" },
  { token: "--space-6", value: "24px" },
  { token: "--space-8", value: "32px" },
  { token: "--space-10", value: "40px" },
  { token: "--space-12", value: "48px" },
];

const radiusTokens = [
  { name: "Small", token: "--radius-sm", value: "6px" },
  { name: "Medium", token: "--radius-md", value: "8px" },
  { name: "Large", token: "--radius-lg", value: "12px" },
  { name: "XLarge", token: "--radius-xl", value: "16px" },
];

interface ComponentCatalogRow {
  id: string;
  component: string;
  category: string;
  statesCovered: number;
  status: "Ready" | "Interactive" | "AI Token";
  tone: "success" | "info" | "ai";
}

const componentCatalogRows: ComponentCatalogRow[] = [
  {
    id: "cmp-btn",
    component: "Button",
    category: "Actions",
    statesCovered: 5,
    status: "Ready",
    tone: "success",
  },
  {
    id: "cmp-input",
    component: "Input / Select / Textarea",
    category: "Form Controls",
    statesCovered: 5,
    status: "Interactive",
    tone: "info",
  },
  {
    id: "cmp-card",
    component: "Card & KPI Card",
    category: "Containers",
    statesCovered: 4,
    status: "Ready",
    tone: "success",
  },
  {
    id: "cmp-table",
    component: "DataTable",
    category: "Data Display",
    statesCovered: 4,
    status: "Interactive",
    tone: "info",
  },
  {
    id: "cmp-drawer",
    component: "Dialog & Drawer",
    category: "Overlays",
    statesCovered: 3,
    status: "AI Token",
    tone: "ai",
  },
];

export function DesignSystemPreview() {
  const [clickCount, setClickCount] = React.useState(0);
  const [isButtonLoading, setIsButtonLoading] = React.useState(false);

  // Interactive Form Control States
  const [textValue, setTextValue] = React.useState("HIDS Light Mode Token");
  const [selectValue, setSelectValue] = React.useState<string>("balanced");
  const [notesValue, setNotesValue] = React.useState(
    "Supports English (Inter) and 中文双语排版 (Noto Sans SC) with crisp tabular numbers."
  );
  const [showFormErrors, setShowFormErrors] = React.useState(false);

  // Interactive KPI Card Selection
  const [selectedKpi, setSelectedKpi] = React.useState<string>("tokens");

  // Interactive Table View Mode
  const [tableState, setTableState] = React.useState<"populated" | "loading" | "empty" | "error">(
    "populated"
  );

  // Interactive Dialog & Drawer
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [drawerNote, setDrawerNote] = React.useState("Verified desktop 400px / mobile full width.");

  const handleSimulatedLoading = () => {
    setIsButtonLoading(true);
    window.setTimeout(() => {
      setIsButtonLoading(false);
      toast.success("Action completed", {
        description: "Simulated async button state resolved cleanly.",
      });
    }, 650);
  };

  const handleValidateForm = (event: React.FormEvent) => {
    event.preventDefault();
    if (!textValue.trim() || !notesValue.trim()) {
      setShowFormErrors(true);
      toast.error("Validation error", {
        description: "Required design system inputs cannot be empty.",
      });
      return;
    }
    setShowFormErrors(false);
    toast.success("Form values valid", {
      description: `Density "${selectValue}" saved in preview state.`,
    });
  };

  const tableColumns: DataTableColumn<ComponentCatalogRow>[] = [
    {
      id: "component",
      header: "Component",
      sortValue: (row) => row.component,
      cell: (row) => <span className="font-medium text-text-primary">{row.component}</span>,
    },
    {
      id: "category",
      header: "Category",
      sortValue: (row) => row.category,
      cell: (row) => <span className="text-text-secondary">{row.category}</span>,
    },
    {
      id: "statesCovered",
      header: "States",
      align: "right",
      sortValue: (row) => row.statesCovered,
      cell: (row) => (
        <span className="hids-numeric font-medium text-text-primary">{row.statesCovered}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => <StatusIndicator label={row.status} tone={row.tone} />,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Top Preview Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-light text-primary">
              <PaletteIcon className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-heading text-sm font-semibold text-text-primary sm:text-base">
                  HIDS Design System V1.0
                </span>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  Stage 1 Preview
                </Badge>
              </div>
              <p className="truncate hids-caption text-text-secondary">
                Hybrid • Light Mode • Balanced Density
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                toast.info("HIDS V1.0 Tokens Active", {
                  description: "All tokens are centralized in src/app/globals.css.",
                })
              }
            >
              <BellIcon aria-hidden="true" />
              <span className="hidden sm:inline">Test Toast</span>
            </Button>
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 text-xs font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
            >
              <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 hids-page-container">
        {/* Hero / Intro */}
        <section className="flex flex-col gap-2 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">Light Mode Only</Badge>
            <Badge variant="outline">Token-Driven</Badge>
            <Badge variant="ai">
              <SparklesIcon aria-hidden="true" />
              <span>AI Surface Ready</span>
            </Badge>
          </div>
          <h1 className="hids-display text-text-primary">
            HIDS V1.0 Foundation &amp; Component Gallery
          </h1>
          <p className="max-w-3xl hids-body text-text-secondary">
            Centralized color, typography, spacing, radius, shadow, and layout tokens paired with
            interactive UI primitives across Normal, Hover, Active, Disabled, and Error states.
          </p>
        </section>

        {/* Quick Section Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList variant="line">
            <TabsTrigger value="all">Full Gallery</TabsTrigger>
            <TabsTrigger value="tokens">Foundations &amp; Tokens</TabsTrigger>
            <TabsTrigger value="controls">Forms &amp; Buttons</TabsTrigger>
            <TabsTrigger value="feedback">Overlays, Table &amp; States</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6 flex flex-col gap-8">
            <TokensSection />
            <ButtonsSection
              clickCount={clickCount}
              onIncrement={() => setClickCount((c) => c + 1)}
              isLoading={isButtonLoading}
              onTriggerLoading={handleSimulatedLoading}
            />
            <FormsSection
              textValue={textValue}
              onTextChange={setTextValue}
              selectValue={selectValue}
              onSelectChange={setSelectValue}
              notesValue={notesValue}
              onNotesChange={setNotesValue}
              showFormErrors={showFormErrors}
              onToggleError={() => setShowFormErrors((prev) => !prev)}
              onSubmit={handleValidateForm}
            />
            <CardsAndBadgesSection selectedKpi={selectedKpi} onSelectKpi={setSelectedKpi} />
            <TableSection
              columns={tableColumns}
              tableState={tableState}
              onChangeTableState={setTableState}
            />
            <OverlaysAndStatesSection
              dialogOpen={dialogOpen}
              onDialogOpenChange={setDialogOpen}
              drawerOpen={drawerOpen}
              onDrawerOpenChange={setDrawerOpen}
              drawerNote={drawerNote}
              onDrawerNoteChange={setDrawerNote}
            />
          </TabsContent>

          <TabsContent value="tokens" className="mt-6 flex flex-col gap-8">
            <TokensSection />
          </TabsContent>

          <TabsContent value="controls" className="mt-6 flex flex-col gap-8">
            <ButtonsSection
              clickCount={clickCount}
              onIncrement={() => setClickCount((c) => c + 1)}
              isLoading={isButtonLoading}
              onTriggerLoading={handleSimulatedLoading}
            />
            <FormsSection
              textValue={textValue}
              onTextChange={setTextValue}
              selectValue={selectValue}
              onSelectChange={setSelectValue}
              notesValue={notesValue}
              onNotesChange={setNotesValue}
              showFormErrors={showFormErrors}
              onToggleError={() => setShowFormErrors((prev) => !prev)}
              onSubmit={handleValidateForm}
            />
          </TabsContent>

          <TabsContent value="feedback" className="mt-6 flex flex-col gap-8">
            <CardsAndBadgesSection selectedKpi={selectedKpi} onSelectKpi={setSelectedKpi} />
            <TableSection
              columns={tableColumns}
              tableState={tableState}
              onChangeTableState={setTableState}
            />
            <OverlaysAndStatesSection
              dialogOpen={dialogOpen}
              onDialogOpenChange={setDialogOpen}
              drawerOpen={drawerOpen}
              onDrawerOpenChange={setDrawerOpen}
              drawerNote={drawerNote}
              onDrawerNoteChange={setDrawerNote}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        <h2 className="hids-h2 text-text-primary">{title}</h2>
      </div>
      <p className="hids-body-sm text-text-secondary">{description}</p>
    </div>
  );
}

function TokensSection() {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeading
        icon={<PaletteIcon className="size-5" aria-hidden="true" />}
        title="1. Color, Typography, Spacing, Radius & Shadow Tokens"
        description="All colors, spacing steps, typography scales, radii, shadows, and layout metrics derive strictly from CSS custom properties in globals.css."
      />

      {/* Color Swatches */}
      <div className="grid gap-4 md:grid-cols-2">
        {colorGroups.map((group) => (
          <Card key={group.group}>
            <CardHeader>
              <CardTitle>{group.group}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <div
                  key={item.cssVar}
                  className="flex items-center gap-3 rounded-md border border-border bg-surface-muted p-2.5"
                >
                  <div
                    className="size-9 shrink-0 rounded-sm border border-border-strong"
                    style={{ backgroundColor: `var(${item.cssVar})` }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-text-primary">
                      {item.name}
                    </div>
                    <div className="truncate font-mono text-[11px] text-primary">{item.cssVar}</div>
                    <div className="truncate text-[11px] text-text-secondary">{item.role}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Typography + Spacing/Radius/Shadow/Layout */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TypeIcon className="size-4 text-primary" aria-hidden="true" />
              <CardTitle>Typography Scale (Inter + Noto Sans SC)</CardTitle>
            </div>
            <CardDescription>
              Latin metrics use Inter with tabular numerals; CJK text falls back to Noto Sans SC.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span className="hids-display text-text-primary">Display 30px / 企业概览</span>
              <span className="font-mono text-xs text-text-muted">600</span>
            </div>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span className="hids-h1 text-text-primary">H1 Page Title 24px / 页面标题</span>
              <span className="font-mono text-xs text-text-muted">600</span>
            </div>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span className="hids-h2 text-text-primary">H2 Section Heading 20px / 模块标题</span>
              <span className="font-mono text-xs text-text-muted">600</span>
            </div>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span className="hids-h3 text-text-primary">H3 Card Heading 16px / 卡片标题</span>
              <span className="font-mono text-xs text-text-muted">600</span>
            </div>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span className="hids-body text-text-primary">
                Body 14px — Standard interface copy &amp; 中文正文阅读清晰度验证。
              </span>
              <span className="font-mono text-xs text-text-muted">400</span>
            </div>
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <span className="hids-body-sm text-text-secondary">
                Body Small 13px — Table cells &amp; supporting descriptions
              </span>
              <span className="font-mono text-xs text-text-muted">400</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="hids-caption hids-numeric text-text-muted">
                Caption 12px • Tabular Numerals: 012,345.67 | 98.4%
              </span>
              <span className="font-mono text-xs text-text-muted">400</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <LayersIcon className="size-4 text-primary" aria-hidden="true" />
              <CardTitle>Spacing (4px Grid), Radius, Shadow &amp; Layout</CardTitle>
            </div>
            <CardDescription>
              Consistent geometric rhythm across cards, inputs, tables, and drawers.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {/* Spacing */}
            <div className="flex flex-col gap-1.5">
              <span className="hids-caption font-semibold text-text-secondary">
                4px Spacing Scale
              </span>
              <div className="flex flex-col gap-1.5">
                {spacingTokens.map((item) => (
                  <div key={item.token} className="flex items-center gap-3 text-xs">
                    <span className="w-24 font-mono text-text-secondary">{item.token}</span>
                    <div
                      className="h-3 rounded-sm bg-primary"
                      style={{ width: `var(${item.token})` }}
                      aria-hidden="true"
                    />
                    <span className="hids-numeric text-text-muted">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Radius & Shadows */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {radiusTokens.map((r) => (
                <div
                  key={r.token}
                  className="flex flex-col items-center justify-center border border-border-strong bg-surface-muted p-3 text-center shadow-xs"
                  style={{ borderRadius: `var(${r.token})` }}
                >
                  <span className="text-xs font-medium text-text-primary">{r.name}</span>
                  <span className="font-mono text-[11px] text-text-secondary">{r.value}</span>
                </div>
              ))}
            </div>

            {/* Layout tokens summary */}
            <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-surface-muted p-3 text-xs sm:grid-cols-3">
              <div>
                <div className="text-text-secondary">Sidebar</div>
                <div className="font-mono font-medium text-text-primary">256px / 72px</div>
              </div>
              <div>
                <div className="text-text-secondary">Header</div>
                <div className="font-mono font-medium text-text-primary">64px</div>
              </div>
              <div>
                <div className="text-text-secondary">Drawer</div>
                <div className="font-mono font-medium text-text-primary">400px / 360px</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ButtonsSection({
  clickCount,
  onIncrement,
  isLoading,
  onTriggerLoading,
}: {
  clickCount: number;
  onIncrement: () => void;
  isLoading: boolean;
  onTriggerLoading: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeading
        icon={<MousePointerClickIcon className="size-5" aria-hidden="true" />}
        title="2. Button Variants & Interactive States"
        description="Supports Normal, Hover, Active/Pressed, Loading, and Disabled states across semantic variants."
      />

      <Card>
        <CardHeader>
          <CardTitle>Variants &amp; Sizes</CardTitle>
          <CardDescription>
            Standard height 36px (default) and 40px (lg). Click buttons below to verify live state.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={onIncrement}>
              Primary ({clickCount})
            </Button>
            <Button type="button" variant="secondary" onClick={onIncrement}>
              Secondary
            </Button>
            <Button type="button" variant="outline" onClick={onIncrement}>
              Outline
            </Button>
            <Button type="button" variant="ghost" onClick={onIncrement}>
              Ghost
            </Button>
            <Button type="button" variant="destructive" onClick={onIncrement}>
              Destructive
            </Button>
            <Button type="button" variant="ai" onClick={onIncrement}>
              <SparklesIcon aria-hidden="true" />
              AI Assisted
            </Button>
            <Button type="button" variant="link" onClick={onIncrement}>
              Link Action
            </Button>
          </div>

          {/* Explicit State Showcase */}
          <div className="grid gap-3 rounded-md border border-border bg-surface-muted p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="flex flex-col gap-2">
              <span className="hids-caption font-medium text-text-secondary">Normal</span>
              <Button type="button" onClick={onIncrement}>
                Normal Button
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="hids-caption font-medium text-text-secondary">Hover Preview</span>
              <Button type="button" className="bg-primary-hover" onClick={onIncrement}>
                Hovered State
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="hids-caption font-medium text-text-secondary">Active / Focus</span>
              <Button
                type="button"
                className="bg-primary-hover ring-3 ring-primary/25"
                onClick={onIncrement}
              >
                Active Focused
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="hids-caption font-medium text-text-secondary">Loading (Async)</span>
              <Button type="button" loading={isLoading} onClick={onTriggerLoading}>
                {isLoading ? "Processing..." : "Trigger Loading"}
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="hids-caption font-medium text-text-secondary">Disabled</span>
              <Button type="button" disabled title="Action unavailable">
                Disabled State
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" size="sm" variant="outline">
              Small (32px)
            </Button>
            <Button type="button" size="default" variant="outline">
              Default (36px)
            </Button>
            <Button type="button" size="lg" variant="outline">
              Large (40px)
            </Button>
            <Button type="button" size="icon" variant="outline" aria-label="Settings">
              <SlidersHorizontalIcon aria-hidden="true" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function FormsSection({
  textValue,
  onTextChange,
  selectValue,
  onSelectChange,
  notesValue,
  onNotesChange,
  showFormErrors,
  onToggleError,
  onSubmit,
}: {
  textValue: string;
  onTextChange: (val: string) => void;
  selectValue: string;
  onSelectChange: (val: string) => void;
  notesValue: string;
  onNotesChange: (val: string) => void;
  showFormErrors: boolean;
  onToggleError: () => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeading
        icon={<SlidersHorizontalIcon className="size-5" aria-hidden="true" />}
        title="3. Input, Select & Textarea (Normal, Active, Disabled, Error)"
        description="40px height controls, 8px border radius, primary focus rings, and accessible validation messages."
      />

      <Card>
        <form onSubmit={onSubmit}>
          <CardHeader className="border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Interactive Form Controls Matrix</CardTitle>
                <CardDescription>
                  Edit fields, toggle error preview, or submit to validate.
                </CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={onToggleError}>
                {showFormErrors ? "Clear Error Preview" : "Preview Error State"}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="grid gap-5 pt-5 md:grid-cols-2">
            <FormField
              id="ds-input-normal"
              label="Input — Normal / Active"
              required
              hint="40px height, 8px radius, focus border uses primary token."
              error={showFormErrors ? "This field is shown in validation error state." : undefined}
            >
              <Input
                id="ds-input-normal"
                value={textValue}
                onChange={(event) => onTextChange(event.target.value)}
                placeholder="Enter token label..."
                aria-invalid={showFormErrors || undefined}
              />
            </FormField>

            <FormField
              id="ds-input-disabled"
              label="Input — Disabled"
              disabled
              hint="Disabled state uses surface-muted background and muted text."
            >
              <Input id="ds-input-disabled" value="Read-only disabled value" disabled />
            </FormField>

            <FormField
              id="ds-select-active"
              label="Select — Interactive"
              required
              error={showFormErrors ? "Please verify density selection." : undefined}
            >
              <Select
                value={selectValue}
                onValueChange={(value) => {
                  if (value) onSelectChange(value);
                }}
              >
                <SelectTrigger id="ds-select-active" aria-invalid={showFormErrors || undefined}>
                  <SelectValue placeholder="Choose density..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="balanced">Balanced Density (HIDS Default)</SelectItem>
                  <SelectItem value="compact">Compact Table Mode</SelectItem>
                  <SelectItem value="comfortable">Comfortable Reading Mode</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField id="ds-select-disabled" label="Select — Disabled" disabled>
              <Select value="locked" disabled>
                <SelectTrigger id="ds-select-disabled">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="locked">Locked System Preset</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="ds-textarea-active"
              label="Textarea — Interactive & Error Capable"
              required
              className="md:col-span-2"
              error={showFormErrors ? "Description must contain valid guideline notes." : undefined}
            >
              <Textarea
                id="ds-textarea-active"
                value={notesValue}
                onChange={(event) => onNotesChange(event.target.value)}
                aria-invalid={showFormErrors || undefined}
              />
            </FormField>
          </CardContent>

          <CardFooter className="justify-between">
            <span className="hids-caption text-text-secondary">
              Selected density: <strong className="text-text-primary">{selectValue}</strong>
            </span>
            <Button type="submit" size="default">
              <CheckIcon aria-hidden="true" />
              Validate Form
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

function CardsAndBadgesSection({
  selectedKpi,
  onSelectKpi,
}: {
  selectedKpi: string;
  onSelectKpi: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeading
        icon={<ComponentIcon className="size-5" aria-hidden="true" />}
        title="4. Cards, KPI Cards, Badges & Status Indicators"
        description="White card surfaces with subtle 1px borders, tabular KPI values, and semantic status tokens."
      />

      {/* Interactive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Design Tokens"
          value={38}
          supportingText="Click card to toggle active state"
          trend={{ label: "+100% Central", direction: "up" }}
          icon={<PaletteIcon className="size-4" aria-hidden="true" />}
          active={selectedKpi === "tokens"}
          onClick={() => onSelectKpi("tokens")}
        />
        <KpiCard
          label="UI Primitives"
          value={16}
          supportingText="Interactive light-mode baseline"
          trend={{ label: "Stage 1", direction: "neutral" }}
          icon={<ComponentIcon className="size-4" aria-hidden="true" />}
          active={selectedKpi === "primitives"}
          onClick={() => onSelectKpi("primitives")}
        />
        <KpiCard
          label="Validation Issues"
          value={0}
          supportingText="Zero raw hex or console errors"
          trend={{ label: "-100%", direction: "down" }}
          icon={<ActivityIcon className="size-4" aria-hidden="true" />}
          active={selectedKpi === "issues"}
          onClick={() => onSelectKpi("issues")}
        />
        <KpiCard
          label="Locked Metric (Disabled)"
          value="—"
          supportingText="Disabled KPI card state"
          disabled
          onClick={() => onSelectKpi("disabled")}
        />
      </div>

      {/* Badges & Status Indicators */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card interactive>
          <CardHeader>
            <CardTitle>Semantic Badges</CardTitle>
            <CardDescription>
              Neutral and semantic surface tokens; used sparingly without rainbow card overload.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge variant="default">Primary</Badge>
            <Badge variant="secondary">Primary Light</Badge>
            <Badge variant="neutral">Neutral</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="ai">
              <SparklesIcon aria-hidden="true" />
              AI Generated
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Indicators (Accessible Icon + Text)</CardTitle>
            <CardDescription>
              Status always combines semantic color with icon/dot and descriptive text.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <StatusIndicator label="Approved" tone="success" />
            <StatusIndicator label="Pending Review" tone="warning" />
            <StatusIndicator label="Rejected" tone="danger" />
            <StatusIndicator label="Processing" tone="info" />
            <StatusIndicator label="AI Draft" tone="ai" />
            <StatusIndicator label="Draft" tone="neutral" showIcon={false} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TableSection({
  columns,
  tableState,
  onChangeTableState,
}: {
  columns: DataTableColumn<ComponentCatalogRow>[];
  tableState: "populated" | "loading" | "empty" | "error";
  onChangeTableState: (state: "populated" | "loading" | "empty" | "error") => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeading
        icon={<LayersIcon className="size-5" aria-hidden="true" />}
        title="5. Table Component (Sort, Search, Loading, Empty, Error)"
        description="44px header in surface-muted, ~52px rows, responsive horizontal overflow container, and built-in states."
      />

      <DataTable
        columns={columns}
        data={tableState === "empty" ? [] : componentCatalogRows}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Filter components..."
        searchFilter={(row, query) =>
          row.component.toLowerCase().includes(query) ||
          row.category.toLowerCase().includes(query) ||
          row.status.toLowerCase().includes(query)
        }
        isLoading={tableState === "loading"}
        error={
          tableState === "error"
            ? "Simulated table fetch error: unable to load component metadata."
            : null
        }
        onRetry={() => onChangeTableState("populated")}
        emptyTitle="No components match this state"
        emptyDescription="Switch back to Populated or clear your search filter to restore rows."
        emptyAction={
          <Button type="button" size="sm" onClick={() => onChangeTableState("populated")}>
            <RotateCcwIcon aria-hidden="true" />
            Restore Populated Data
          </Button>
        }
        toolbarExtra={
          <div className="flex flex-wrap gap-1.5">
            {(["populated", "loading", "empty", "error"] as const).map((state) => (
              <Button
                key={state}
                type="button"
                size="xs"
                variant={tableState === state ? "default" : "outline"}
                onClick={() => onChangeTableState(state)}
              >
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </Button>
            ))}
          </div>
        }
      />
    </div>
  );
}

function OverlaysAndStatesSection({
  dialogOpen,
  onDialogOpenChange,
  drawerOpen,
  onDrawerOpenChange,
  drawerNote,
  onDrawerNoteChange,
}: {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
  drawerOpen: boolean;
  onDrawerOpenChange: (open: boolean) => void;
  drawerNote: string;
  onDrawerNoteChange: (val: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeading
        icon={<PanelRightOpenIcon className="size-5" aria-hidden="true" />}
        title="6. Dialog, Drawer, Tabs, Tooltip, Toast, Skeleton, Empty & Error States"
        description="Interactive overlays and standardized feedback states ready for Milestone 1 shell and subsequent modules."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Dialog, Drawer, Tooltip, Toast */}
        <Card>
          <CardHeader>
            <CardTitle>Interactive Overlays &amp; Notifications</CardTitle>
            <CardDescription>
              Test modal Dialog, right-side Drawer (400px desktop / full mobile), Tooltips, and
              Sonner Toasts.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2.5">
              <Dialog open={dialogOpen} onOpenChange={onDialogOpenChange}>
                <DialogTrigger render={<Button type="button" variant="default" />}>
                  Open Dialog
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm Design Token Change</DialogTitle>
                    <DialogDescription>
                      This modal demonstrates HIDS dialog spacing, backdrop, focus management, and
                      footer actions.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="rounded-md border border-border bg-surface-muted p-3 text-xs text-text-secondary">
                    Surface tokens and border tokens stay consistent across modals and cards.
                  </div>
                  <DialogFooter>
                    <DialogClose render={<Button type="button" variant="outline" />}>
                      Cancel
                    </DialogClose>
                    <Button
                      type="button"
                      onClick={() => {
                        onDialogOpenChange(false);
                        toast.success("Dialog confirmed");
                      }}
                    >
                      Confirm Action
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Drawer open={drawerOpen} onOpenChange={onDrawerOpenChange}>
                <DrawerTrigger render={<Button type="button" variant="ai" />}>
                  <PanelRightOpenIcon aria-hidden="true" />
                  Open Right Drawer
                </DrawerTrigger>
                <DrawerContent side="right">
                  <DrawerHeader>
                    <DrawerTitle>HIDS Right Drawer</DrawerTitle>
                    <DrawerDescription>
                      400px desktop width, 360px tablet, full-width on mobile viewports.
                    </DrawerDescription>
                  </DrawerHeader>
                  <div className="flex flex-1 flex-col gap-4 p-6">
                    <FormField id="drawer-note" label="Drawer Notes">
                      <Textarea
                        id="drawer-note"
                        value={drawerNote}
                        onChange={(event) => onDrawerNoteChange(event.target.value)}
                      />
                    </FormField>
                    <div className="rounded-md border border-ai-accent/20 bg-ai-surface p-3 text-xs text-text-primary">
                      Subtle AI surface token (`--ai-surface`) reserved for assistant or insight
                      blocks.
                    </div>
                  </div>
                  <DrawerFooter>
                    <DrawerClose render={<Button type="button" variant="outline" />}>
                      Close
                    </DrawerClose>
                    <Button
                      type="button"
                      onClick={() => {
                        onDrawerOpenChange(false);
                        toast.info("Drawer note saved");
                      }}
                    >
                      Save Note
                    </Button>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>

              <Tooltip>
                <TooltipTrigger render={<Button type="button" variant="outline" />}>
                  <InfoIcon aria-hidden="true" />
                  Hover / Focus Tooltip
                </TooltipTrigger>
                <TooltipContent>
                  Uses --text-primary surface with accessible keyboard focus trigger.
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <span className="mr-1 hids-caption font-medium text-text-secondary">Toasts:</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => toast.success("Saved successfully")}
              >
                Success Toast
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => toast.info("Processing demo update")}
              >
                Info Toast
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => toast.warning("Review required before approval")}
              >
                Warning Toast
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => toast.error("Validation check failed")}
              >
                Error Toast
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs & Skeleton */}
        <Card>
          <CardHeader>
            <CardTitle>Tabs &amp; Skeleton Loading</CardTitle>
            <CardDescription>
              Pill tabs for local switches and Skeleton blocks for async loading states.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <Tabs defaultValue="tab-overview">
              <TabsList>
                <TabsTrigger value="tab-overview">Overview</TabsTrigger>
                <TabsTrigger value="tab-skeleton">Skeleton Preview</TabsTrigger>
                <TabsTrigger value="tab-disabled" disabled>
                  Disabled Tab
                </TabsTrigger>
              </TabsList>
              <TabsContent
                value="tab-overview"
                className="rounded-md border border-border bg-surface-muted p-4 text-xs text-text-secondary"
              >
                Default pill TabsList uses surface-muted container and white active tab surface.
              </TabsContent>
              <TabsContent
                value="tab-skeleton"
                className="flex flex-col gap-2.5 rounded-md border border-border bg-surface p-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-64 max-w-full" />
                  </div>
                </div>
                <Skeleton className="h-16 w-full" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Standalone Empty State & Error State */}
      <div className="grid gap-4 lg:grid-cols-2">
        <EmptyState
          title="Empty State Pattern"
          description="Displayed when a filtered table, list, or queue contains zero items."
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => toast.info("Empty state action clicked")}
            >
              Reset Filters
            </Button>
          }
        />
        <ErrorState
          title="Error State Pattern"
          description="Displayed when a simulated request or validation flow fails, with explicit recovery."
          onRetry={() => toast.success("Retry action triggered")}
        />
      </div>
    </div>
  );
}
