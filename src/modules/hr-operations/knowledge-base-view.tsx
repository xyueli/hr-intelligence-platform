"use client";

import * as React from "react";
import { BookOpenIcon, PlusIcon, SearchIcon } from "lucide-react";
import { FormField } from "@/components/forms/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate } from "@/lib/formatters";
import { knowledgeService } from "@/services";
import type { KnowledgeCategory, KnowledgeDocument, KnowledgeVisibility } from "@/types";

const CATEGORIES: Array<KnowledgeCategory | "All"> = [
  "All",
  "HR Policy",
  "Handbook",
  "Benefits",
  "Recruitment Guidelines",
  "Operations SOP",
];

export function KnowledgeBaseView() {
  useDemoRevision();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<KnowledgeCategory | "All">("All");
  const [activeDoc, setActiveDoc] = React.useState<KnowledgeDocument | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);

  const [newTitle, setNewTitle] = React.useState("");
  const [newCategory, setNewCategory] = React.useState<KnowledgeCategory>("HR Policy");
  const [newVisibility, setNewVisibility] = React.useState<KnowledgeVisibility>("employee");
  const [newSummary, setNewSummary] = React.useState("");
  const [newContent, setNewContent] = React.useState("");
  const [formError, setFormError] = React.useState("");

  const docs = knowledgeService.listDocuments({ role: "hr", query, category });

  const handleCreateDoc = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newTitle.trim() || !newSummary.trim() || !newContent.trim()) {
      setFormError("Title, summary, and content are required.");
      return;
    }
    const created = knowledgeService.createDocument({
      title: newTitle.trim(),
      category: newCategory,
      visibility: newVisibility,
      version: "v1.0",
      summary: newSummary.trim(),
      content: newContent.trim(),
      tags: [newCategory.toLowerCase(), newVisibility],
    });
    setFormError("");
    setNewTitle("");
    setNewSummary("");
    setNewContent("");
    setCreateOpen(false);
    toast.success("Knowledge document added", { description: created.title });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L1 · Knowledge Management</Badge>
            <Badge variant="outline">Shared Policy Repository</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">HR Knowledge Base</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Manage employee-visible handbooks alongside internal HR recruitment guidelines and SOPs.
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button type="button" />}>
            <PlusIcon aria-hidden="true" />
            <span>Add Demo Document</span>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <form onSubmit={handleCreateDoc} className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>Create Demo Knowledge Document</DialogTitle>
                <DialogDescription>
                  Employee-visible documents also become searchable in Employee Company Knowledge.
                </DialogDescription>
              </DialogHeader>

              <FormField
                id="kb-title"
                label="Document Title"
                required
                error={formError || undefined}
              >
                <Input
                  id="kb-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Q1 Learning Reimbursement Policy"
                />
              </FormField>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField id="kb-cat" label="Category" required>
                  <Select
                    value={newCategory}
                    onValueChange={(v) => v && setNewCategory(v as KnowledgeCategory)}
                  >
                    <SelectTrigger id="kb-cat">
                      <SelectValue>{newCategory}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField id="kb-vis" label="Visibility" required>
                  <Select
                    value={newVisibility}
                    onValueChange={(v) => v && setNewVisibility(v as KnowledgeVisibility)}
                  >
                    <SelectTrigger id="kb-vis">
                      <SelectValue>
                        {newVisibility === "employee" ? "Employee Visible" : "HR Internal Only"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="employee">Employee Visible</SelectItem>
                      <SelectItem value="hr">HR Internal Only</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              <FormField id="kb-summary" label="Summary" required>
                <Input
                  id="kb-summary"
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Concise 1-sentence policy overview"
                />
              </FormField>

              <FormField id="kb-content" label="Policy Content" required>
                <Textarea
                  id="kb-content"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Enter demo policy guidelines..."
                />
              </FormField>

              <DialogFooter>
                <DialogClose render={<Button type="button" variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button type="submit">Publish Demo Doc</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search policies, tags, or content..."
              aria-label="Search Knowledge Base"
              className="pl-9"
            />
          </div>
          <div className="w-full sm:w-56">
            <Select
              value={category}
              onValueChange={(v) => v && setCategory(v as KnowledgeCategory | "All")}
            >
              <SelectTrigger aria-label="Filter by category">
                <SelectValue>{category === "All" ? "All Categories" : category}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Documents Grid */}
      {docs.length === 0 ? (
        <EmptyState
          title="No matching knowledge documents"
          description="Try clearing your search query or selecting All Categories."
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc) => (
            <Card key={doc.id} interactive>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={doc.visibility === "employee" ? "success" : "warning"}>
                    {doc.visibility === "employee" ? "Employee Visible" : "HR Only"}
                  </Badge>
                  <span className="font-mono text-xs text-text-muted">{doc.version}</span>
                </div>
                <CardTitle className="mt-1">{doc.title}</CardTitle>
                <CardDescription>{doc.summary}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto flex items-center justify-between gap-2 pt-0 text-xs text-text-secondary">
                <span>
                  {doc.category} · {formatDate(doc.updatedAt)}
                </span>
                <Button type="button" size="xs" variant="outline" onClick={() => setActiveDoc(doc)}>
                  <BookOpenIcon aria-hidden="true" />
                  <span>Read</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Reader Drawer */}
      <Drawer open={Boolean(activeDoc)} onOpenChange={(open) => !open && setActiveDoc(null)}>
        <DrawerContent side="right">
          {activeDoc && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={activeDoc.visibility === "employee" ? "success" : "warning"}>
                    {activeDoc.visibility === "employee" ? "Employee Visible" : "HR Internal Only"}
                  </Badge>
                  <Badge variant="outline">{activeDoc.version}</Badge>
                </div>
                <DrawerTitle className="mt-1">{activeDoc.title}</DrawerTitle>
                <DrawerDescription>
                  {activeDoc.category} · Updated {formatDate(activeDoc.updatedAt)}
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6 text-sm text-text-primary">
                <p className="font-medium text-text-secondary">{activeDoc.summary}</p>
                <div className="rounded-md border border-border bg-surface-muted p-4 leading-relaxed">
                  {activeDoc.content}
                </div>
                <div className="flex flex-wrap gap-1.5">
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
