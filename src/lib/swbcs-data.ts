// Sample content for the prototype. Names, services and contacts are placeholders.
import type { CheckIn, NeedKey, Task } from "./swbcs-logic";

export const STUDENT = { name: "Alya Pratama", id: "2702345678", program: "Computer Science", batch: "B30" };
export const ADVISOR = { name: "Dr. Ratna Wijaya", role: "Academic Advisor" };

export type CompetencyKey =
  | "time"
  | "self"
  | "adaptability"
  | "communication"
  | "collaboration"
  | "problem"
  | "learning"
  | "motivation";

export const COMPETENCIES: { key: CompetencyKey; label: string; short: string; prompt: string }[] = [
  { key: "time", label: "Time Management", short: "Time", prompt: "I plan my week and finish tasks before the deadline." },
  { key: "self", label: "Self-Management", short: "Self-mgmt", prompt: "I stay calm and organised when things get busy." },
  { key: "adaptability", label: "Adaptability", short: "Adapt", prompt: "I adjust quickly when plans or requirements change." },
  { key: "communication", label: "Communication", short: "Comms", prompt: "I explain my ideas clearly in class and in writing." },
  { key: "collaboration", label: "Collaboration", short: "Teamwork", prompt: "I contribute reliably and listen well in group work." },
  { key: "problem", label: "Problem Solving", short: "Problem", prompt: "I break hard problems down and try different approaches." },
  { key: "learning", label: "Continuous Learning", short: "Learning", prompt: "I look for feedback and learn beyond what is required." },
  { key: "motivation", label: "Motivation & Study Consistency", short: "Consistency", prompt: "I keep a steady study routine, even on low-energy days." },
];

export type Assessment = Record<CompetencyKey, number>;

export const PREVIOUS_ASSESSMENT: Assessment = {
  time: 2, self: 3, adaptability: 3, communication: 3, collaboration: 4, problem: 3, learning: 3, motivation: 2,
};
export const CURRENT_ASSESSMENT: Assessment = {
  time: 3, self: 3, adaptability: 4, communication: 3, collaboration: 4, problem: 3, learning: 4, motivation: 2,
};

export const SAMPLE_CHECKINS: CheckIn[] = [
  { week: "Week 9", workload: 3, stress: 2, sleep: 4, motivation: 4, engagement: 4 },
  { week: "Week 10", workload: 3, stress: 3, sleep: 4, motivation: 4, engagement: 3 },
  { week: "Week 11", workload: 4, stress: 3, sleep: 3, motivation: 3, engagement: 3 },
  { week: "Week 12", workload: 4, stress: 4, sleep: 3, motivation: 3, engagement: 3 },
  { week: "Week 13", workload: 5, stress: 4, sleep: 2, motivation: 3, engagement: 3 },
];

export const SAMPLE_TASKS: Task[] = [
  { id: "t1", course: "Program Design Methods", title: "Final project report", deadline: "2026-12-17", hours: 8, status: "In progress", reminder: true },
  { id: "t2", course: "Data Structures", title: "Linked list assignment", deadline: "2026-12-18", hours: 5, status: "Not started", reminder: true },
  { id: "t3", course: "Calculus", title: "Problem set 6", deadline: "2026-12-14", hours: 3, status: "Not started", reminder: false },
  { id: "t4", course: "Character Building", title: "Group presentation slides", deadline: "2026-12-21", hours: 4, status: "In progress", reminder: true },
  { id: "t5", course: "Statistics", title: "Quiz revision", deadline: "2026-12-22", hours: 3, status: "Not started", reminder: false },
  { id: "t6", course: "Data Structures", title: "Lab report 4", deadline: "2026-12-29", hours: 4, status: "Not started", reminder: false },
  { id: "t7", course: "Statistics", title: "Survey analysis worksheet", deadline: "2026-12-11", hours: 2, status: "Done", reminder: false },
];

export type GoalStatus = "In progress" | "Completed" | "On hold";
export const GOAL_STATUSES: GoalStatus[] = ["In progress", "Completed", "On hold"];
export type ReminderFrequency = "Off" | "Daily" | "Weekly" | "Every 2 weeks";
export const REMINDER_FREQUENCIES: ReminderFrequency[] = ["Off", "Daily", "Weekly", "Every 2 weeks"];

export type Goal = {
  id: string;
  competency: CompetencyKey;
  description: string;
  /** YYYY-MM-DD */
  targetDate: string;
  status: GoalStatus;
  progress: number;
  reminder: ReminderFrequency;
};

export const SAMPLE_GOALS: Goal[] = [
  { id: "g1", competency: "time", description: "Plan every week on Sunday evening and start tasks 3 days before the deadline.", targetDate: "2027-01-31", status: "In progress", progress: 40, reminder: "Weekly" },
  { id: "g2", competency: "motivation", description: "Study in two focused 45-minute blocks on weekdays.", targetDate: "2027-01-15", status: "In progress", progress: 65, reminder: "Daily" },
  { id: "g3", competency: "communication", description: "Speak up at least once in every group meeting.", targetDate: "2026-12-05", status: "Completed", progress: 100, reminder: "Off" },
];

export type Resource = {
  id: string;
  title: string;
  type: "Guide" | "Workshop" | "Advising" | "Service" | "Peer support";
  description: string;
  detail: string;
  action: string;
  needs: NeedKey[];
};

export const RESOURCES: Resource[] = [
  { id: "r1", title: "Academic advisor consultation", type: "Advising", description: "Book a 30-minute session to talk through your study plan, course load or anything that is getting in the way.", detail: "Mon-Fri, 09:00-16:00 · Advisor office or online", action: "Request a session", needs: ["advising", "overwhelmed", "time"] },
  { id: "r2", title: "Weekly planning guide", type: "Guide", description: "A short, step-by-step guide to estimating task effort and ordering overlapping deadlines.", detail: "10-minute read · Printable template included", action: "Open guide", needs: ["time", "overwhelmed"] },
  { id: "r3", title: "Time management workshop", type: "Workshop", description: "A hands-on session on prioritising, time-blocking and planning around organisation activities.", detail: "Every second Thursday, 15:00 · Student centre", action: "Reserve a seat", needs: ["time", "balance"] },
  { id: "r4", title: "Student support & counselling service", type: "Service", description: "Talk to trained campus staff when study pressure feels like too much. Confidential and free for students.", detail: "Mon-Fri, 08:00-17:00 · Walk-in or by appointment", action: "Contact the service", needs: ["overwhelmed", "balance", "motivation"] },
  { id: "r5", title: "Peer mentoring programme", type: "Peer support", description: "Get matched with a senior student from your programme for study tips and regular check-ins.", detail: "Matching takes about one week", action: "Ask for a mentor", needs: ["motivation", "advising", "teamwork"] },
  { id: "r6", title: "Study and rest routine guide", type: "Guide", description: "Practical ideas for building a steady study rhythm with proper breaks and wind-down time.", detail: "8-minute read", action: "Open guide", needs: ["balance", "motivation"] },
  { id: "r7", title: "Teamwork skills programme", type: "Workshop", description: "A competency-development programme on sharing roles, giving feedback and handling group conflict.", detail: "3 sessions · Next intake in January", action: "Join the programme", needs: ["teamwork"] },
];

export type ShareKey = "help" | "workload" | "goals" | "stress";

export const SHARE_OPTIONS: { key: ShareKey; label: string; hint: string }[] = [
  { key: "help", label: "Type of help I need", hint: "The support needs you selected" },
  { key: "workload", label: "Current workload summary", hint: "Open tasks, hours and workload level" },
  { key: "goals", label: "Competency goals in progress", hint: "Goal descriptions, progress and status" },
  { key: "stress", label: "General study stress level", hint: "Your latest weekly rating only, never the full check-in" },
];
