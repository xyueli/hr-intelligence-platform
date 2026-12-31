import {
  getDemoRevision,
  getDemoState,
  mutateSetAiAssistEnabled,
  resetDemoStore,
  subscribeDemoStore,
} from "@/mocks/demo-store";
import type { OffboardingRecord, OnboardingRecord } from "@/types";

export const operationsService = {
  subscribe: subscribeDemoStore,
  getRevision: getDemoRevision,

  resetDemoData() {
    resetDemoStore();
  },

  isAiEnabled(): boolean {
    return getDemoState().aiAssistEnabled;
  },

  setAiEnabled(enabled: boolean): boolean {
    return mutateSetAiAssistEnabled(enabled);
  },

  listOnboardingRecords(): OnboardingRecord[] {
    return getDemoState().onboardingRecords;
  },

  listOffboardingRecords(): OffboardingRecord[] {
    return getDemoState().offboardingRecords;
  },

  getOperationsSummary() {
    const state = getDemoState();
    const onboardingActive = state.onboardingRecords.filter((r) => r.status !== "Completed").length;
    const demoOfferHandoffs = state.onboardingRecords.filter((r) => r.isDemoHandoff).length;
    const offboardingActive = state.offboardingRecords.filter(
      (r) => r.status !== "Completed"
    ).length;
    const pendingLeaveApprovals = state.leaveRequests.filter(
      (r) => r.status === "Pending" || r.status === "In Review"
    ).length;

    return {
      onboardingActive,
      demoOfferHandoffs,
      offboardingActive,
      pendingLeaveApprovals,
    };
  },
};
