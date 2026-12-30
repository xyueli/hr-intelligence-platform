"use client";

import * as React from "react";
import { RotateCcwIcon, SendIcon, ShieldCheckIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { ROLE_CONFIGS, getRouteMeta, type WorkspaceRole } from "@/config/navigation";

interface AssistantMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  meta?: string;
}

export interface GlobalAssistantDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: WorkspaceRole;
  pathname: string;
}

function buildContextualGreeting(
  role: WorkspaceRole,
  title: string,
  path: string
): AssistantMessage {
  const roleConfig = ROLE_CONFIGS[role];
  return {
    id: `greeting-${role}-${path}`,
    sender: "assistant",
    text: `You are viewing "${title}" inside ${roleConfig.label}. Ask a question or pick a suggested action below to preview role-aware assistance.`,
    meta: `Demo Preview · ${roleConfig.accessScope}`,
  };
}

function buildDemoReply(prompt: string, role: WorkspaceRole, title: string, path: string): string {
  const roleConfig = ROLE_CONFIGS[role];
  if (role === "executive") {
    return `[Demo Preview · Aggregate-First] Received "${prompt}" for ${title} (${path}). Responses in ${roleConfig.label} stay strictly at aggregate departmental level without exposing individual PII, payslips, or candidate records.`;
  }
  if (role === "hr") {
    return `[Demo Preview · HR Operational Scope] Context locked to ${title} (${path}). Live mock data and workflow automation for this module will connect in Milestones 2–6 while keeping human approvals explicit.`;
  }
  return `[Demo Preview · Employee Self-Service] Context locked to ${title} (${path}). Employee Assistant helps summarize personal policies and draft requests without modifying records autonomously.`;
}

export function GlobalAssistantDrawer({
  open,
  onOpenChange,
  role,
  pathname,
}: GlobalAssistantDrawerProps) {
  const roleConfig = ROLE_CONFIGS[role];
  const routeMeta = getRouteMeta(pathname, role);
  const contextKey = `${role}:${routeMeta.path}`;
  const [inputValue, setInputValue] = React.useState("");
  const [messagesByContext, setMessagesByContext] = React.useState<
    Record<string, AssistantMessage[]>
  >({});
  const nextIdRef = React.useRef(1);

  const greeting = React.useMemo(
    () => buildContextualGreeting(role, routeMeta.title, routeMeta.path),
    [role, routeMeta.title, routeMeta.path]
  );

  const messages = messagesByContext[contextKey] ?? [greeting];

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const userSeq = nextIdRef.current++;
    const replySeq = nextIdRef.current++;
    const userMsg: AssistantMessage = {
      id: `user-${userSeq}`,
      sender: "user",
      text: trimmed,
    };
    const replyMsg: AssistantMessage = {
      id: `assistant-${replySeq}`,
      sender: "assistant",
      text: buildDemoReply(trimmed, role, routeMeta.title, routeMeta.path),
      meta: `Demo Preview Response · ${routeMeta.path}`,
    };
    setMessagesByContext((prev) => ({
      ...prev,
      [contextKey]: [...(prev[contextKey] ?? [greeting]), userMsg, replyMsg],
    }));
    setInputValue("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendPrompt(inputValue);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent side="right" data-slot="global-assistant-drawer">
        <DrawerHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-ai-surface text-ai-accent">
              <SparklesIcon className="size-4" aria-hidden="true" />
            </span>
            <DrawerTitle>Global AI Assistant</DrawerTitle>
            <Badge variant="ai">Demo Preview</Badge>
          </div>
          <DrawerDescription>
            Contextual assistant scoped to your active role and route.
          </DrawerDescription>
        </DrawerHeader>

        {/* Active Role & Page Context Banner */}
        <div className="border-b border-border bg-ai-surface/65 px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-text-primary">{roleConfig.label}</span>
            <span className="font-mono text-[11px] text-ai-accent">{routeMeta.path}</span>
          </div>
          <div className="mt-1 text-xs font-medium text-text-primary">Page: {routeMeta.title}</div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-text-secondary">
            <ShieldCheckIcon className="size-3.5 shrink-0 text-ai-accent" aria-hidden="true" />
            <span>{roleConfig.accessScope}</span>
          </div>
        </div>

        {/* Conversation Area */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.sender === "user"
                  ? "ml-auto max-w-[85%] rounded-lg bg-primary px-3.5 py-2.5 text-xs text-primary-foreground"
                  : "mr-auto max-w-[92%] rounded-lg border border-border bg-surface-muted px-3.5 py-2.5 text-xs text-text-primary"
              }
            >
              <p className="leading-relaxed">{msg.text}</p>
              {msg.meta && (
                <div className="mt-1.5 text-[10px] font-medium text-text-muted">{msg.meta}</div>
              )}
            </div>
          ))}

          {/* Suggested Actions */}
          <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
            <div className="text-[11px] font-semibold tracking-wide text-text-secondary uppercase">
              Suggested for this page
            </div>
            <div className="flex flex-col gap-1.5">
              {routeMeta.suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendPrompt(prompt)}
                  className="rounded-md border border-border bg-surface px-3 py-2 text-left text-xs text-text-primary transition-colors hover:border-ai-accent/40 hover:bg-ai-surface cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Input */}
        <DrawerFooter className="flex-col gap-2 sm:flex-col">
          <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
            <Input
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder={`Ask about ${routeMeta.title}...`}
              aria-label="Ask Global AI Assistant"
              className="flex-1"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={!inputValue.trim()}
            >
              <SendIcon className="size-4" aria-hidden="true" />
            </Button>
          </form>
          <div className="flex w-full items-center justify-between text-[11px] text-text-muted">
            <span>Deterministic demo preview · No live LLM connected</span>
            <button
              type="button"
              onClick={() =>
                setMessagesByContext((prev) => ({
                  ...prev,
                  [contextKey]: [greeting],
                }))
              }
              className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <RotateCcwIcon className="size-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
