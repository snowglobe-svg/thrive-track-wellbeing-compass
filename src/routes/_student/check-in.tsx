import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, LifeBuoy } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Disclaimer, PageHeader } from "@/components/app-shell";
import { RatingScale } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { RESOURCES } from "@/lib/swbcs-data";
import {
  CURRENT_WEEK,
  INDICATORS,
  NEEDS,
  balanceScore,
  concernAreas,
  suggestedNeeds,
  supportNeed,
  workloadSummary,
  type CheckIn,
  type IndicatorKey,
  type Ratings,
} from "@/lib/swbcs-logic";
import { useSwbcs } from "@/lib/swbcs-store";

const TITLE = "Well-being Check-in — SWBCS";
const DESCRIPTION =
  "Rate your workload, study stress, sleep, motivation and engagement for the week and get general study feedback.";

export const Route = createFileRoute("/_student/check-in")({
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
  component: CheckInPage,
});

const FEEDBACK: Record<IndicatorKey, string> = {
  workload:
    "Your workload felt heavy. Try listing every open task with an hour estimate, then pick the two that matter most for tomorrow.",
  stress:
    "Study stress was high this week. Breaking big assignments into smaller steps can make them feel more manageable.",
  sleep:
    "You were short on sleep. A fixed wind-down time, even on busy days, usually helps focus more than a late study session.",
  motivation:
    "Motivation dipped. Short, timed study blocks with a clear finish line are often easier to start.",
  engagement:
    "You felt less engaged in class. Preparing one question before each session can make it easier to take part.",
};

function CheckInPage() {
  const { checkIns, checkedInThisWeek } = useSwbcs();
  const current = checkIns.find((c) => c.week === CURRENT_WEEK);

  return (
    <>
      <PageHeader
        title="Well-being Check-in"
        description={`${CURRENT_WEEK} · A short weekly reflection on how studying is going. Only you can see it unless you choose to share.`}
      />
      {checkedInThisWeek && current ? <Feedback checkIn={current} /> : <CheckInForm />}
      <History />
      <Disclaimer />
    </>
  );
}

function CheckInForm() {
  const { addCheckIn } = useSwbcs();
  const navigate = useNavigate();
  const [ratings, setRatings] = useState<Partial<Ratings>>({});
  const [attempted, setAttempted] = useState(false);
  const missing = INDICATORS.filter((i) => ratings[i.key] === undefined);

  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    const { workload, stress, sleep, motivation, engagement } = ratings;
    if (
      workload === undefined ||
      stress === undefined ||
      sleep === undefined ||
      motivation === undefined ||
      engagement === undefined
    ) {
      return;
    }
    addCheckIn({ workload, stress, sleep, motivation, engagement });
    toast.success("Check-in saved");
  }

  return (
    <form onSubmit={submit} className="rounded-xl border bg-card p-5 sm:p-6">
      {attempted && missing.length > 0 ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Please rate the remaining {missing.length === 1 ? "indicator" : "indicators"}:{" "}
            {missing.map((i) => i.label).join(", ")}.
          </span>
        </div>
      ) : null}
      <ol className="space-y-7">
        {INDICATORS.map((indicator, index) => (
          <li key={indicator.key}>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {index + 1} of {INDICATORS.length} · {indicator.label}
            </p>
            <p className="mt-1 mb-3 font-medium">{indicator.question}</p>
            <RatingScale
              label={indicator.label}
              value={ratings[indicator.key]}
              onChange={(value) => setRatings((r) => ({ ...r, [indicator.key]: value }))}
              low={indicator.low}
              high={indicator.high}
              invalid={attempted}
            />
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard" })}>
          Cancel
        </Button>
        <Button type="submit">Submit Check-in</Button>
      </div>
    </form>
  );
}

function Feedback({ checkIn }: { checkIn: CheckIn }) {
  const { tasks } = useSwbcs();
  const concerns = concernAreas(checkIn);
  const high = supportNeed(checkIn) === "high";
  const needs = suggestedNeeds(checkIn, workloadSummary(tasks).level);
  const resources = RESOURCES.filter((r) => r.needs.some((n) => needs.includes(n))).slice(0, 3);
  const firstNeed = needs[0];

  return (
    <section aria-label="Check-in feedback" className="space-y-5">
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div>
            <h2 className="font-semibold">Check-in saved for {checkIn.week}</h2>
            <p className="text-sm text-muted-foreground">
              Study balance this week: {balanceScore(checkIn)} out of 5.
            </p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {INDICATORS.map((i) => (
            <div key={i.key} className="rounded-lg bg-muted/60 p-3">
              <dt className="text-xs text-muted-foreground">{i.label}</dt>
              <dd className="mt-1 text-xl font-bold">{checkIn[i.key]}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <h2 className="font-semibold">
          {high ? "This looks like a demanding week" : "General feedback"}
        </h2>
        {concerns.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Your ratings look steady. Keep the routine that is working, and plan next week's tasks
            before the weekend.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {concerns.map((key) => (
              <li key={key}>• {FEEDBACK[key]}</li>
            ))}
          </ul>
        )}
      </div>

      {high ? (
        <div className="rounded-xl border border-warning-foreground/20 bg-warning p-5 text-warning-foreground sm:p-6">
          <div className="flex items-start gap-3">
            <LifeBuoy className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <h2 className="font-semibold">Support resources that may help</h2>
              <p className="text-sm opacity-90">
                Based on your ratings, not a diagnosis. Reaching out early is a normal part of
                studying.
              </p>
            </div>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {resources.map((r) => (
              <li key={r.id} className="rounded-lg bg-card p-3 text-card-foreground">
                <p className="text-xs text-muted-foreground">{r.type}</p>
                <p className="mt-0.5 text-sm font-medium">{r.title}</p>
              </li>
            ))}
          </ul>
          <Button asChild className="mt-4">
            <Link to="/resources" search={firstNeed ? { need: firstNeed } : {}}>
              {firstNeed
                ? `See support for: ${NEEDS.find((n) => n.key === firstNeed)?.label ?? "your needs"}`
                : "Open Support Resources"}
            </Link>
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function History() {
  const { checkIns } = useSwbcs();
  return (
    <section className="mt-6 rounded-xl border bg-card p-5 sm:p-6">
      <h2 className="font-semibold">Previous check-ins</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="py-2 pr-3 font-medium">Week</th>
              {INDICATORS.map((i) => (
                <th key={i.key} className="px-2 py-2 font-medium">
                  {i.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...checkIns].reverse().map((c) => (
              <tr key={c.week} className="border-b last:border-0">
                <td className="py-2.5 pr-3 font-medium">{c.week}</td>
                {INDICATORS.map((i) => (
                  <td key={i.key} className="px-2 py-2.5">
                    {c[i.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
