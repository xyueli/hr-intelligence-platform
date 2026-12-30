import { getDemoState, mutateReviewTask, subscribeDemoStore } from "@/mocks/demo-store";
import type { DemoActionResult, TaskItem, TaskStatus } from "@/types";

export const taskService = {
  subscribe: subscribeDemoStore,

  listTasks(filter?: { status?: TaskStatus | "All" }): TaskItem[] {
    const { tasks } = getDemoState();
    if (!filter?.status || filter.status === "All") return tasks;
    return tasks.filter((t) => t.status === filter.status);
  },

  reviewTask(input: {
    taskId: string;
    status: TaskStatus;
    note?: string;
  }): DemoActionResult<TaskItem> {
    const updated = mutateReviewTask(input);
    if (!updated) {
      return {
        ok: false,
        error: "Task not found.",
        message: "Unable to update task.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: updated,
      message: `Task "${updated.title}" marked as ${updated.status} (demo).`,
      isSimulated: true,
    };
  },
};
