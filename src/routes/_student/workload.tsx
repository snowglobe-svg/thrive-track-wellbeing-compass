import { createFileRoute } from "@tanstack/react-router";
import { Bell, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { Disclaimer, PageHeader } from "@/components/app-shell";
import { FieldError, NativeSelect } from "@/components/fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  TASK_STATUSES,
  TODAY,
  dueLabel,
  formatDate,
  sortByDeadline,
  workloadSummary,
} from "@/lib/swbcs-logic";
import { useSwbcs } from "@/lib/swbcs-store";

const TITLE = "Academic Workload — SWBCS";
const DESCRIPTION =
  "Record assignments, deadlines and estimated effort, and see a simple summary of how heavy your week is.";

export const Route = createFileRoute("/_student/workload")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WorkloadPage,
});

const chartConfig = { hours: { label: "Hours left", color: "var(--chart-1)" } } satisfies ChartConfig;

function WorkloadPage() {
  const { tasks, setTaskStatus } = useSwbcs();
  const summary = workloadSummary(tasks);
  const ordered = sortByDeadline(tasks);

  const byCourse = new Map<string, number>();
  for (const t of tasks) {
    if (t.status !== "Done") byCourse.set(t.course, (byCourse.get(t.course) ?? 0) + t.hours);
  }
  const chartData = [...byCourse].map(([course, hours]) => ({ course, hours }));

  const stats = [
    { label: "Workload level", value: summary.level, hint: `${summary.hoursThisWeek}h due within 7 days` },
    { label: "Open tasks", value: String(summary.openTasks), hint: `${summary.hoursRemaining}h estimated in total` },
    { label: "Due in 7 days", value: String(summary.dueThisWeek), hint: "Sorted by nearest deadline" },
    { label: "Overdue", value: String(summary.overdue), hint: summary.overdue > 0 ? "Start with these" : "All on track" },
  ];

  return (
    <>
      <PageHeader
        title="Academic Workload"
        description="Every assignment, deadline and effort estimate in one list, ordered by what is due first."
        action={<AddTaskDialog />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight">{s.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Tasks</h2>
          <ul className="mt-2 divide-y">
            {ordered.map((t) => {
              const done = t.status === "Done";
              const overdue = !done && dueLabel(t.deadline).includes("overdue");
              return (
                <li
                  key={t.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3.5"
                >
                  <div className="min-w-0">
                    <p className={done ? "truncate text-sm font-medium text-muted-foreground line-through" : "truncate text-sm font-medium"}>
                      {t.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                      <span className="truncate">{t.course}</span>
                      <span>· {t.hours}h</span>
                      {t.reminder ? (
                        <span className="inline-flex items-center gap-1">
                          · <Bell className="size-3" aria-hidden /> Reminder on
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-xs">
                      <span className="font-medium">{formatDate(t.deadline)}</span>{" "}
                      {done ? null : overdue ? (
                        <Badge variant="destructive">{dueLabel(t.deadline)}</Badge>
                      ) : (
                        <span className="text-muted-foreground">· {dueLabel(t.deadline)}</span>
                      )}
                    </span>
                    <NativeSelect
                      aria-label={`Status of ${t.title}`}
                      value={t.status}
                      onChange={(e) => {
                        const next = TASK_STATUSES.find((v) => v === e.target.value);
                        if (next) setTaskStatus(t.id, next);
                      }}
                      className="h-8 w-32 text-xs"
                    >
                      {TASK_STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </NativeSelect>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Hours left by course</h2>
          <p className="text-sm text-muted-foreground">Estimated effort for open tasks.</p>
          {chartData.length > 0 ? (
            <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-64 w-full">
              <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="course"
                  width={110}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: string) => (v.length > 16 ? `${v.slice(0, 15)}…` : v)}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar isAnimationActive={false} dataKey="hours" fill="var(--color-hours)" radius={6} />
              </BarChart>
            </ChartContainer>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">All tasks are done.</p>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Workload level: under 10h due in 7 days is Light, 10 to 20h is Moderate, more than 20h
            is Heavy. Overdue work is counted.
          </p>
        </section>
      </div>

      <Disclaimer />
    </>
  );
}

type TaskErrors = { course?: string; title?: string; deadline?: string; hours?: string };

function AddTaskDialog() {
  const { addTask } = useSwbcs();
  const [open, setOpen] = useState(false);
  const [course, setCourse] = useState("");
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [hours, setHours] = useState("");
  const [reminder, setReminder] = useState(true);
  const [errors, setErrors] = useState<TaskErrors>({});

  function reset() {
    setCourse("");
    setTitle("");
    setDeadline("");
    setHours("");
    setReminder(true);
    setErrors({});
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: TaskErrors = {};
    const estimate = Number(hours);
    if (!course.trim()) next.course = "Enter the course name.";
    if (!title.trim()) next.title = "Enter the assignment name.";
    if (!deadline) next.deadline = "Choose a deadline.";
    if (!hours || !Number.isFinite(estimate) || estimate <= 0 || estimate > 200) {
      next.hours = "Enter the hours you expect it to take (more than 0).";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    addTask({
      course: course.trim(),
      title: title.trim(),
      deadline,
      hours: estimate,
      status: "Not started",
      reminder,
    });
    setOpen(false);
    reset();
    toast.success("Task Saved Successfully", {
      description: reminder ? "A deadline reminder has been scheduled." : "No reminder set.",
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" aria-hidden />
          Add Task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Task</DialogTitle>
          <DialogDescription>
            Record the assignment and how long you think it will take.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="task-course">Course</Label>
            <Input id="task-course" value={course} onChange={(e) => setCourse(e.target.value)} maxLength={80} aria-invalid={errors.course !== undefined} aria-describedby="task-course-error" />
            <FieldError id="task-course-error" message={errors.course} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Assignment</Label>
            <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} aria-invalid={errors.title !== undefined} aria-describedby="task-title-error" />
            <FieldError id="task-title-error" message={errors.title} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="task-deadline">Deadline</Label>
              <Input id="task-deadline" type="date" min={TODAY} value={deadline} onChange={(e) => setDeadline(e.target.value)} aria-invalid={errors.deadline !== undefined} aria-describedby="task-deadline-error" />
              <FieldError id="task-deadline-error" message={errors.deadline} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-hours">Estimated hours</Label>
              <Input id="task-hours" type="number" inputMode="decimal" min={0.5} step={0.5} value={hours} onChange={(e) => setHours(e.target.value)} aria-invalid={errors.hours !== undefined} aria-describedby="task-hours-error" />
              <FieldError id="task-hours-error" message={errors.hours} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <Label htmlFor="task-reminder" className="flex flex-col items-start gap-0.5">
              <span>Deadline reminder</span>
              <span className="text-xs font-normal text-muted-foreground">
                Notify me 3 days and 1 day before
              </span>
            </Label>
            <Switch id="task-reminder" checked={reminder} onCheckedChange={setReminder} />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
