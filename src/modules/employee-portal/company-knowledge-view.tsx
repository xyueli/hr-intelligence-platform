"use client";

import * as React from "react";
import { BookOpenIcon, SearchIcon, ShieldCheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate } from "@/lib/formatters";
import { knowledgeService } from "@/services";
import type { KnowledgeCategory, KnowledgeDocument } from "@/types";

const EMPLOYEE_CATEGORIES: Array<KnowledgeCategory | "All"> = [
  "All",
  "HR Policy",
  "Handbook",
  "Benefits",
];

export function CompanyKnowledgeView() {
  useDemoRevision();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<KnowledgeCategory | "All">("All");
  const [activeDoc, setActiveDoc] = React.useState<KnowledgeDocument | null>(null);

  // Strictly scoped to employee-visible content (internal HR SOPs excluded by service)
  const docs = knowledgeService.listDocuments({
    role: "employee",
    query,
    category,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L1 · Company Knowledge</Badge>
            <Badge variant="outline">Employee-Visible Scope</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Company Knowledge</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Search official employee handbooks, leave policies, benefits guides, and HR service
            SLAs.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-3 py-1.5 text-xs text-text-secondary">
          <ShieldCheckIcon className="size-3.5 text-primary" aria-hidden="true" />
          <span>Internal HR-only SOPs are hidden by role access scope</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon
            className="pointer-events-none absolute top-2.5 left-3 size-4 text-text-muted"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search policies, hybrid hours, leave rules, or wellness guides..."
            aria-label="Search company knowledge"
            className="pl-9"
          />
        </div>

        <Tabs
          value={category}
          onValueChange={(value) => {
            if (value) setCategory(value as KnowledgeCategory | "All");
          }}
        >
          <TabsList>
            {EMPLOYEE_CATEGORIES.map((cat) => (
              <TabsTrigger key={cat} value={cat}>
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {docs.length === 0 ? (
        <EmptyState
          title="No employee policies match your search"
          description="Try clearing keywords or switching to All categories."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {docs.map((doc) => (
            <Card
              key={doc.id}
              className="cursor-pointer transition-colors hover:border-primary/40"
              onClick={() => setActiveDoc(doc)}
            >
              <CardHeader>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="neutral">{doc.category}</Badge>
                    <Badge variant="outline">{doc.version}</Badge>
                  </div>
                  <span className="text-xs text-text-muted">
                    Updated {formatDate(doc.updatedAt)}
                  </span>
                </div>
                <CardTitle className="flex items-center gap-2">
                  <BookOpenIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{doc.title}</span>
                </CardTitle>
                <CardDescription>{doc.summary}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {doc.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    #{tag}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Policy Reader Drawer */}
      <Drawer
        open={Boolean(activeDoc)}
        onOpenChange={(open) => {
          if (!open) setActiveDoc(null);
        }}
      >
        <DrawerContent side="right">
          {activeDoc && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{activeDoc.category}</Badge>
                  <Badge variant="outline">{activeDoc.version}</Badge>
                  <Badge variant="secondary">Employee-Visible</Badge>
                </div>
                <DrawerTitle>{activeDoc.title}</DrawerTitle>
                <DrawerDescription>
                  Document {activeDoc.id} · Effective / Updated {formatDate(activeDoc.updatedAt)}
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4 text-sm">
                <p className="rounded-lg border border-border bg-surface-muted/60 p-3 text-text-secondary">
                  {activeDoc.summary}
                </p>
                <div className="leading-relaxed text-text-primary">{activeDoc.content}</div>
                <div className="flex flex-wrap gap-1.5 border-t border-border pt-3">
                  {activeDoc.tags.map((tag) => (
                    <Badge key={tag} variant="neutral">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
