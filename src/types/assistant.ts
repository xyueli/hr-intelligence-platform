import type { WorkspaceRole } from "@/config/navigation";

export interface AssistantContext {
  role: WorkspaceRole;
  route: string;
  pageTitle: string;
  selectedEntityId?: string;
  selectedEntityLabel?: string;
}

export interface AssistantSuggestion {
  id: string;
  label: string;
  prompt: string;
  capabilityType: "Type A" | "Type B" | "Type C";
}

export interface AssistantResponse {
  id: string;
  role: WorkspaceRole;
  route: string;
  answer: string;
  sources: string[];
  capabilityType: "Type A" | "Type B" | "Type C";
  disclaimer: string;
  isDemoAi: true;
}
