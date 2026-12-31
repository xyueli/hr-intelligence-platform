"use client";

import * as React from "react";
import { InfoIcon, RotateCcwIcon, SendIcon, ShieldCheckIcon, SparklesIcon } from "lucide-react";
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
import { useDemoRevision } from "@/hooks/use-demo-store";
import { assistantService, operationsService } from "@/services";

interface AssistantMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  capabilityType?: "Type A" | "Type B" | "Type C";
  sources?: string[];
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
    text: `You are viewing "${title}" inside ${roleConfig.label}. Ask a question or pick a suggested action below to inspect role-scoped assistance.`,
    capabilityType: "Type B",
    meta: `Demo Preview · ${roleConfig.accessScope}`,
  };
}

export function GlobalAssistantDrawer({
  open,
  onOpenChange,
  role,
  pathname,
}: GlobalAssistantDrawerProps) {
  useDemoRevision();
  const aiEnabled = operationsService.isAiEnabled();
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

    const response = assistantService.askAssistant(
      {
        role,
        route: routeMeta.path,
        pageTitle: routeMeta.title,
      },
      trimmed
    );

    const formattedText =
      role === "executive"
        ? response.answer.replace("[Demo AI · Aggregate-First]", "[Demo Preview · Aggregate-First]")
        : response.answer;

    const replyMsg: AssistantMessage = {
      id: `assistant-${replySeq}`,
      sender: "assistant",
      text: formattedText,
      capabilityType: response.capabilityType,
      sources: response.sources,
      meta: `${response.disclaimer} · ${routeMeta.path}`,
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
            <Badge variant={aiEnabled ? "ai" : "warning"}>
              {aiEnabled ? "Demo Preview" : "AI Paused"}
            </Badge>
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

        {!aiEnabled && (
          <div className="flex items-start gap-2 border-b border-warning/30 bg-warning-surface px-6 py-2.5 text-[11px] text-text-primary">
            <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
            <span>
              Modular AI helpers are paused in HR Settings. Core deterministic forms and approvals
              continue operating normally.
            </span>
          </div>
        )}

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
              {msg.sender === "assistant" && msg.capabilityType && (
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                    {msg.capabilityType}
                  </Badge>
                  <span className="text-[10px] font-medium text-text-muted">
                    Simulated Response
                  </span>
                </div>
              )}
              <p className="leading-relaxed">{msg.text}</p>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {msg.sources.map((src) => (
                    <Badge key={src} variant="neutral" className="h-5 px-1.5 text-[10px]">
                      {src}
                    </Badge>
                  ))}
                </div>
              )}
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
                  className="cursor-pointer rounded-md border border-border bg-surface px-3 py-2 text-left text-xs text-text-primary transition-colors hover:border-ai-accent/40 hover:bg-ai-surface"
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
            <span>Simulated demo assistant · No external actions</span>
            <button
              type="button"
              onClick={() =>
                setMessagesByContext((prev) => ({
                  ...prev,
                  [contextKey]: [greeting],
                }))
              }
              className="inline-flex cursor-pointer items-center gap-1 text-text-secondary hover:text-text-primary"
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
