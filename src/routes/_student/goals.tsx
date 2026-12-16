import { createFileRoute } from "@tanstack/react-router";
import { Bell, BellOff, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Disclaimer, PageHeader } from "@/components/app-shell";
import { FieldError, NativeSelect } from "@/components/fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  COMPETENCIES,
  GOAL_STATUSES,
  REMINDER_FREQUENCIES,
  type CompetencyKey,
  type Goal,
  type GoalStatus,
  type ReminderFrequency,
} from "@/lib/swbcs-data";
import { TODAY, formatDate } from "@/lib/swbcs-logic";
import { useSwbcs } from "@/lib/swbcs-store";

const TITLE = "Development Goals — SWBCS";
const DESCRIPTION =
  "Set personal development goals for a soft skill, choose a target date and reminder, and update your progress.";

export const Route = createFileRoute("/_student/goals")({
  validateSearch: z.object({ competency: z.string().optional() }),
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
  component: GoalsPage,
});

function isCompetency(value: string | undefined): value is CompetencyKey {
  return COMPETENCIES.some((c) => c.key === value);
}

function GoalsPage() {
  const { goals } = useSwbcs();
  const { competency } = Route.useSearch();
  const preset = isCompetency(competency) ? competency : undefined;
  const active = goals.filter((g) => g.status !== "Completed");
  const completed = goals.filter((g) => g.status === "Completed");

  return (
    <>
      <PageHeader
        title="Development Goals"
        description="Turn a competency you want to improve into a concrete goal with a target date, then keep its progress up to date."
        action={<CreateGoalDialog key={preset ?? "none"} preset={preset} />}
      />

      <section aria-label="Active goals" className="space-y-4">
        {active.map((g) => (
          <GoalCard key={g.id} goal={g} />
        ))}
        {active.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No active goals. Create one to get started.
          </p>
        ) : null}
      </section>

      {completed.length > 0 ? (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Completed</h2>
          <div className="space-y-4">
            {completed.map((g) => (
              <GoalCard key={g.id} goal={g} />
            ))}
          </div>
        </section>
      ) : null}

      <Disclaimer />
    </>
  );
}

function GoalCard({ goal }: { goal: Goal }) {
  const { updateGoal } = useSwbcs();
  const label = COMPETENCIES.find((c) => c.key === goal.competency)?.label ?? "Competency";

  function setStatus(status: GoalStatus) {
    updateGoal(goal.id, status === "Completed" ? { status, progress: 100 } : { status });
    toast.success(`Goal marked ${status.toLowerCase()}`);
  }

  return (
    <article className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{label}</Badge>
        <Badge variant={goal.status === "Completed" ? "default" : "outline"}>{goal.status}</Badge>
        <span className="ml-auto text-xs text-muted-foreground">
          Target {formatDate(goal.targetDate)} {goal.targetDate.slice(0, 4)}
        </span>
      </div>
      <p className="mt-3 font-medium">{goal.description}</p>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Progress</span>
        <span className="font-semibold">{goal.progress}%</span>
      </div>
      {goal.status === "Completed" ? (
        <Progress value={100} className="mt-2 h-2" />
      ) : (
        <Slider
          aria-label={`Progress for ${label} goal`}
          value={[goal.progress]}
          min={0}
          max={100}
          step={5}
          onValueChange={(v) => updateGoal(goal.id, { progress: v[0] ?? goal.progress })}
          className="mt-3"
        />
      )}

      <div className="mt-5 grid gap-3 border-t pt-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`status-${goal.id}`} className="text-xs text-muted-foreground">
            Status
          </Label>
          <NativeSelect
            id={`status-${goal.id}`}
            value={goal.status}
            onChange={(e) => {
              const next = GOAL_STATUSES.find((v) => v === e.target.value);
              if (next) setStatus(next);
            }}
          >
            {GOAL_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor={`reminder-${goal.id}`}
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            {goal.reminder === "Off" ? (
              <BellOff className="size-3.5" aria-hidden />
            ) : (
              <Bell className="size-3.5" aria-hidden />
            )}
            Reminder
          </Label>
          <NativeSelect
            id={`reminder-${goal.id}`}
            value={goal.reminder}
            onChange={(e) => {
              const next = REMINDER_FREQUENCIES.find((v) => v === e.target.value);
              if (next) updateGoal(goal.id, { reminder: next });
            }}
          >
            {REMINDER_FREQUENCIES.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </NativeSelect>
        </div>
      </div>
    </article>
  );
}

type GoalErrors = { competency?: string; description?: string; targetDate?: string };

function CreateGoalDialog({ preset }: { preset: CompetencyKey | undefined }) {
  const { addGoal } = useSwbcs();
  const [open, setOpen] = useState(preset !== undefined);
  const [competency, setCompetency] = useState<string>(preset ?? "");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [reminder, setReminder] = useState<ReminderFrequency>("Weekly");
  const [errors, setErrors] = useState<GoalErrors>({});

  function reset() {
    setCompetency("");
    setDescription("");
    setTargetDate("");
    setReminder("Weekly");
    setErrors({});
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: GoalErrors = {};
    if (!isCompetency(competency)) next.competency = "Choose the competency to improve.";
    if (!description.trim()) next.description = "Describe what you want to achieve.";
    if (!targetDate) next.targetDate = "Choose a target date.";
    else if (targetDate < TODAY) next.targetDate = "Choose a date from today onwards.";
    setErrors(next);
    if (Object.keys(next).length > 0 || !isCompetency(competency)) return;
    addGoal({
      competency,
      description: description.trim(),
      targetDate,
      status: "In progress",
      progress: 0,
      reminder,
    });
    setOpen(false);
    reset();
    toast.success("Goal Saved Successfully", {
      description:
        reminder === "Off" ? "No reminder set." : `Reminder scheduled: ${reminder.toLowerCase()}.`,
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
          Create Goal
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Goal</DialogTitle>
          <DialogDescription>New goals start as “In progress”.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="goal-competency">Target competency</Label>
            <NativeSelect
              id="goal-competency"
              value={competency}
              onChange={(e) => setCompetency(e.target.value)}
              aria-invalid={errors.competency !== undefined}
              aria-describedby="goal-competency-error"
            >
              <option value="">Choose a competency</option>
              {COMPETENCIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </NativeSelect>
            <FieldError id="goal-competency-error" message={errors.competency} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="goal-description">Goal</Label>
            <Textarea
              id="goal-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="e.g. Start every assignment at least 3 days before it is due"
              aria-invalid={errors.description !== undefined}
              aria-describedby="goal-description-error"
            />
            <FieldError id="goal-description-error" message={errors.description} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="goal-date">Target date</Label>
              <Input
                id="goal-date"
                type="date"
                min={TODAY}
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                aria-invalid={errors.targetDate !== undefined}
                aria-describedby="goal-date-error"
              />
              <FieldError id="goal-date-error" message={errors.targetDate} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="goal-reminder">Reminder</Label>
              <NativeSelect
                id="goal-reminder"
                value={reminder}
                onChange={(e) => {
                  const next = REMINDER_FREQUENCIES.find((v) => v === e.target.value);
                  if (next) setReminder(next);
                }}
              >
                {REMINDER_FREQUENCIES.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
