import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, CheckCircle2, HeartPulse, Target, TrendingUp } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { Disclaimer, PageHeader } from "@/components/app-shell";
import { SharingCard } from "@/components/share-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { COMPETENCIES, RESOURCES, STUDENT } from "@/lib/swbcs-data";
import {
  CURRENT_WEEK,
  balanceScore,
  dueLabel,
  formatDate,
  sortByDeadline,
  suggestedNeeds,
  workloadSummary,
} from "@/lib/swbcs-logic";
import { useSwbcs } from "@/lib/swbcs-store";

const TITLE = "Dashboard — SWBCS";
const DESCRIPTION =
  "Your week at a glance: workload level, upcoming deadlines, well-being trend, goals and suggested campus support.";

export const Route = createFileRoute("/_student/dashboard")({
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
  component: Dashboard,
});

const trendConfig = {
  stress: { label: "Stress", color: "var(--chart-3)" },
  sleep: { label: "Sleep", color: "var(--chart-1)" },
  motivation: { label: "Motivation", color: "var(--chart-2)" },
} satisfies ChartConfig;

function Dashboard() {
  const { checkIns, checkedInThisWeek, tasks, goals } = useSwbcs();
  const summary = workloadSummary(tasks);
  const latest = checkIns.at(-1);
  const upcoming = sortByDeadline(tasks)
    .filter((t) => t.status !== "Done")
    .slice(0, 4);
  const activeGoals = goals.filter((g) => g.status === "In progress");
  const needs = suggestedNeeds(latest, summary.level);
  const suggested = RESOURCES.filter((r) => r.needs.some((n) => needs.includes(n))).slice(0, 2);
  const firstName = STUDENT.name.split(" ")[0] ?? STUDENT.name;

  const stats = [
    {
      label: "Workload this week",
      value: summary.level,
      hint: `${summary.hoursThisWeek}h of work due`,
      icon: TrendingUp,
    },
    {
      label: "Due in 7 days",
      value: String(summary.dueThisWeek),
      hint: summary.overdue > 0 ? `${summary.overdue} overdue` : "Nothing overdue",
      icon: CalendarClock,
    },
    {
      label: "Study balance",
      value: latest ? `${balanceScore(latest)} / 5` : "—",
      hint: latest ? `From ${latest.week} check-in` : "No check-in yet",
      icon: HeartPulse,
    },
    {
      label: "Active goals",
      value: String(activeGoals.length),
      hint: `${goals.filter((g) => g.status === "Completed").length} completed`,
      icon: Target,
    },
  ];

  return (
    <>
      <PageHeader
        title={`Hi, ${firstName}`}
        description={`${CURRENT_WEEK} of the semester · Tuesday, 15 December`}
      />

      <div className="mb-6 flex flex-col gap-3 rounded-xl border bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {checkedInThisWeek ? (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          ) : (
            <HeartPulse className="mt-0.5 size-5 shrink-0" aria-hidden />
          )}
          <div>
            <p className="font-semibold">
              {checkedInThisWeek
                ? "This week's check-in is done"
                : "Your weekly check-in is ready"}
            </p>
            <p className="text-sm opacity-80">
              {checkedInThisWeek
                ? "Come back next week to keep your trend going."
                : "Five quick ratings, about two minutes."}
            </p>
          </div>
        </div>
        <Button asChild className="shrink-0">
          <Link to="/check-in">{checkedInThisWeek ? "View feedback" : "Start check-in"}</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <p className="text-xs font-medium">{label}</p>
              <Icon className="size-4 shrink-0" aria-hidden />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Well-being trend</h2>
          <p className="text-sm text-muted-foreground">Your own weekly ratings, 1 to 5.</p>
          <ChartContainer config={trendConfig} className="mt-4 aspect-auto h-60 w-full">
            <LineChart data={checkIns} margin={{ left: -20, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Line isAnimationActive={false} dataKey="stress" stroke="var(--color-stress)" strokeWidth={2} dot={{ r: 3 }} />
              <Line isAnimationActive={false} dataKey="sleep" stroke="var(--color-sleep)" strokeWidth={2} dot={{ r: 3 }} />
              <Line isAnimationActive={false}
                dataKey="motivation"
                stroke="var(--color-motivation)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ChartContainer>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Next deadlines</h2>
            <Link to="/workload" className="text-sm font-medium text-primary hover:underline">
              All tasks
            </Link>
          </div>
          <ul className="mt-3 divide-y">
            {upcoming.map((t) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {t.course} · {t.hours}h
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatDate(t.deadline)}</p>
                  <p
                    className={
                      dueLabel(t.deadline).includes("overdue")
                        ? "text-xs font-medium text-destructive"
                        : "text-xs text-muted-foreground"
                    }
                  >
                    {dueLabel(t.deadline)}
                  </p>
                </div>
              </li>
            ))}
            {upcoming.length === 0 ? (
              <li className="py-6 text-center text-sm text-muted-foreground">
                No open tasks. Enjoy the break.
              </li>
            ) : null}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Goals in progress</h2>
            <Link to="/goals" className="text-sm font-medium text-primary hover:underline">
              All goals
            </Link>
          </div>
          <ul className="mt-3 space-y-4">
            {activeGoals.slice(0, 3).map((g) => (
              <li key={g.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">
                    {COMPETENCIES.find((c) => c.key === g.competency)?.label}
                  </span>
                  <span className="shrink-0 text-muted-foreground">{g.progress}%</span>
                </div>
                <Progress value={g.progress} className="mt-1.5 h-2" />
              </li>
            ))}
            {activeGoals.length === 0 ? (
              <li className="text-sm text-muted-foreground">No goals in progress yet.</li>
            ) : null}
          </ul>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Suggested support</h2>
            <Link to="/resources" className="text-sm font-medium text-primary hover:underline">
              Browse all
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {suggested.map((r) => (
              <li key={r.id} className="rounded-lg border p-3">
                <Badge variant="secondary">{r.type}</Badge>
                <p className="mt-1.5 text-sm font-medium">{r.title}</p>
              </li>
            ))}
            {suggested.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                Nothing specific this week. You can still browse every resource.
              </li>
            ) : null}
          </ul>
          {suggested.length > 0 ? (
            <Link
              to="/resources"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              See why these were suggested <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          ) : null}
        </section>

        <SharingCard />
      </div>

      <Disclaimer />
    </>
  );
}
