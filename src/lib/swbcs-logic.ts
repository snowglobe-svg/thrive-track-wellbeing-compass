// Pure rules for the SWBCS prototype. Educational support only: nothing here diagnoses or labels a student.

/** The prototype runs on a fixed date so sample deadlines stay meaningful. */
export const TODAY = "2026-12-15";
export const CURRENT_WEEK = "Week 14";

export type IndicatorKey = "workload" | "stress" | "sleep" | "motivation" | "engagement";
export type Ratings = Record<IndicatorKey, number>;
export type CheckIn = Ratings & { week: string };

export type Indicator = {
  key: IndicatorKey;
  label: string;
  question: string;
  low: string;
  high: string;
  /** True when a high rating is the harder end of the scale. */
  higherIsHarder: boolean;
};

export const INDICATORS: Indicator[] = [
  {
    key: "workload",
    label: "Perceived workload",
    question: "How heavy did your academic workload feel this week?",
    low: "Very light",
    high: "Very heavy",
    higherIsHarder: true,
  },
  {
    key: "stress",
    label: "Study-related stress",
    question: "How stressed did you feel about your studies?",
    low: "Not at all",
    high: "Extremely",
    higherIsHarder: true,
  },
  {
    key: "sleep",
    label: "Sleep adequacy",
    question: "Did you get enough sleep to study well?",
    low: "Far too little",
    high: "Plenty",
    higherIsHarder: false,
  },
  {
    key: "motivation",
    label: "Motivation",
    question: "How motivated did you feel to study?",
    low: "Very low",
    high: "Very high",
    higherIsHarder: false,
  },
  {
    key: "engagement",
    label: "Academic engagement",
    question: "How engaged were you in classes and coursework?",
    low: "Not engaged",
    high: "Fully engaged",
    higherIsHarder: false,
  },
];

/** Indicators rated at the harder end of the scale (4-5 for load and stress, 1-2 for the rest). */
export function concernAreas(ratings: Ratings): IndicatorKey[] {
  return INDICATORS.filter((i) =>
    i.higherIsHarder ? ratings[i.key] >= 4 : ratings[i.key] <= 2,
  ).map((i) => i.key);
}

/** Two or more concern areas show support resources; otherwise general feedback. */
export function supportNeed(ratings: Ratings): "high" | "general" {
  return concernAreas(ratings).length >= 2 ? "high" : "general";
}

/** 1-5 balance score where 5 is the most comfortable week. */
export function balanceScore(ratings: Ratings): number {
  const total = INDICATORS.reduce(
    (sum, i) => sum + (i.higherIsHarder ? 6 - ratings[i.key] : ratings[i.key]),
    0,
  );
  return Math.round((total / INDICATORS.length) * 10) / 10;
}

export type TaskStatus = "Not started" | "In progress" | "Done";
export const TASK_STATUSES: TaskStatus[] = ["Not started", "In progress", "Done"];

export type Task = {
  id: string;
  course: string;
  title: string;
  /** YYYY-MM-DD */
  deadline: string;
  hours: number;
  status: TaskStatus;
  reminder: boolean;
};

function toDay(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1) / 86_400_000;
}

export function daysUntil(date: string, today: string = TODAY): number {
  return Math.round(toDay(date) - toDay(today));
}

export type WorkloadLevel = "Light" | "Moderate" | "Heavy";

export type WorkloadSummary = {
  openTasks: number;
  dueThisWeek: number;
  overdue: number;
  hoursThisWeek: number;
  hoursRemaining: number;
  level: WorkloadLevel;
};

/**
 * Simple workload summary: hours still to do in the next 7 days (overdue work included)
 * set the level. Under 10h is Light, 10-20h Moderate, above 20h Heavy.
 */
export function workloadSummary(tasks: Task[], today: string = TODAY): WorkloadSummary {
  const open = tasks.filter((t) => t.status !== "Done");
  const overdue = open.filter((t) => daysUntil(t.deadline, today) < 0);
  const thisWeek = open.filter((t) => {
    const d = daysUntil(t.deadline, today);
    return d >= 0 && d <= 7;
  });
  const sum = (list: Task[]) => list.reduce((s, t) => s + t.hours, 0);
  const hoursThisWeek = sum(thisWeek) + sum(overdue);
  const level: WorkloadLevel =
    hoursThisWeek > 20 ? "Heavy" : hoursThisWeek >= 10 ? "Moderate" : "Light";
  return {
    openTasks: open.length,
    dueThisWeek: thisWeek.length,
    overdue: overdue.length,
    hoursThisWeek,
    hoursRemaining: sum(open),
    level,
  };
}

/** Open tasks first by nearest deadline, finished ones last. */
export function sortByDeadline(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const doneA = a.status === "Done" ? 1 : 0;
    const doneB = b.status === "Done" ? 1 : 0;
    return doneA - doneB || toDay(a.deadline) - toDay(b.deadline);
  });
}

export type NeedKey = "time" | "overwhelmed" | "motivation" | "balance" | "teamwork" | "advising";

export const NEEDS: { key: NeedKey; label: string }[] = [
  { key: "time", label: "Managing my time" },
  { key: "overwhelmed", label: "Feeling overwhelmed" },
  { key: "motivation", label: "Staying motivated" },
  { key: "balance", label: "Balancing study and rest" },
  { key: "teamwork", label: "Working in a team" },
  { key: "advising", label: "Talking to an advisor" },
];

const NEED_BY_INDICATOR: Record<IndicatorKey, NeedKey> = {
  workload: "overwhelmed",
  stress: "overwhelmed",
  sleep: "balance",
  motivation: "motivation",
  engagement: "motivation",
};

/** Needs suggested from the latest check-in and the current workload level. */
export function suggestedNeeds(ratings: Ratings | undefined, level: WorkloadLevel): NeedKey[] {
  const needs = new Set<NeedKey>();
  if (level === "Heavy") needs.add("time");
  if (ratings) {
    for (const key of concernAreas(ratings)) needs.add(NEED_BY_INDICATOR[key]);
    if (supportNeed(ratings) === "high") needs.add("advising");
  }
  return [...needs];
}

const FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function formatDate(date: string): string {
  return FORMAT.format(new Date(toDay(date) * 86_400_000));
}

export function dueLabel(date: string, today: string = TODAY): string {
  const d = daysUntil(date, today);
  if (d < 0) return `${Math.abs(d)} day${d === -1 ? "" : "s"} overdue`;
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `Due in ${d} days`;
}
