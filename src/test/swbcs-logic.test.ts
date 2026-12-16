import { describe, expect, it } from "vitest";

import {
  sortByDeadline,
  suggestedNeeds,
  supportNeed,
  workloadSummary,
  type Ratings,
  type Task,
} from "@/lib/swbcs-logic";

const calm: Ratings = { workload: 3, stress: 2, sleep: 4, motivation: 4, engagement: 4 };

function task(id: string, deadline: string, hours: number, status: Task["status"] = "Not started"): Task {
  return { id, course: "Course", title: id, deadline, hours, status, reminder: false };
}

describe("check-in support need", () => {
  it("gives general feedback for a comfortable week", () => {
    expect(supportNeed(calm)).toBe("general");
  });

  it("gives general feedback when only one indicator is at the hard end", () => {
    expect(supportNeed({ ...calm, stress: 5 })).toBe("general");
  });

  it("shows support resources when two indicators are at the hard end", () => {
    expect(supportNeed({ ...calm, stress: 4, sleep: 2 })).toBe("high");
  });
});

describe("workload summary", () => {
  const today = "2026-12-15";

  it("counts hours due in the next 7 days plus overdue work, and ignores finished tasks", () => {
    const summary = workloadSummary(
      [
        task("soon", "2026-12-17", 8),
        task("edge", "2026-12-22", 3),
        task("late", "2026-12-14", 3),
        task("later", "2026-12-29", 4),
        task("done", "2026-12-16", 6, "Done"),
      ],
      today,
    );
    expect(summary).toEqual({
      openTasks: 4,
      dueThisWeek: 2,
      overdue: 1,
      hoursThisWeek: 14,
      hoursRemaining: 18,
      level: "Moderate",
    });
  });

  it("rates under 10 hours Light and above 20 hours Heavy", () => {
    expect(workloadSummary([task("a", "2026-12-16", 9)], today).level).toBe("Light");
    expect(workloadSummary([task("a", "2026-12-16", 20)], today).level).toBe("Moderate");
    expect(workloadSummary([task("a", "2026-12-16", 21)], today).level).toBe("Heavy");
  });

  it("orders open tasks by nearest deadline with finished tasks last", () => {
    const ordered = sortByDeadline([
      task("done", "2026-12-10", 1, "Done"),
      task("b", "2026-12-20", 1),
      task("a", "2026-12-16", 1),
    ]);
    expect(ordered.map((t) => t.id)).toEqual(["a", "b", "done"]);
  });
});

describe("resource matching", () => {
  it("suggests nothing for a comfortable week with a light workload", () => {
    expect(suggestedNeeds(calm, "Light")).toEqual([]);
  });

  it("matches a heavy workload and a hard check-in to time, overwhelm, rest and advising", () => {
    const needs = suggestedNeeds({ ...calm, stress: 4, sleep: 2 }, "Heavy");
    expect(needs.toSorted()).toEqual(["advising", "balance", "overwhelmed", "time"]);
  });
});
