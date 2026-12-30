import type { WorkspaceRole } from "@/config/navigation";
import {
  getDemoState,
  mutateCreateKnowledgeDocument,
  subscribeDemoStore,
} from "@/mocks/demo-store";
import type { KnowledgeCategory, KnowledgeDocument, KnowledgeVisibility } from "@/types";

export const knowledgeService = {
  subscribe: subscribeDemoStore,

  listDocuments(options: {
    role: WorkspaceRole;
    query?: string;
    category?: KnowledgeCategory | "All";
  }): KnowledgeDocument[] {
    const { knowledgeDocuments } = getDemoState();
    const q = options.query?.trim().toLowerCase() ?? "";

    return knowledgeDocuments.filter((doc) => {
      // Employee role only sees employee-visible docs
      if (options.role === "employee" && doc.visibility !== "employee") {
        return false;
      }
      if (options.category && options.category !== "All" && doc.category !== options.category) {
        return false;
      }
      if (q) {
        const hay =
          `${doc.title} ${doc.summary} ${doc.content} ${doc.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  },

  createDocument(input: {
    title: string;
    category: KnowledgeCategory;
    visibility: KnowledgeVisibility;
    version: string;
    summary: string;
    content: string;
    tags: string[];
  }): KnowledgeDocument {
    return mutateCreateKnowledgeDocument(input);
  },
};
