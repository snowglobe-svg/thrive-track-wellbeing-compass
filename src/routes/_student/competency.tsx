import { Link, createFileRoute } from "@tanstack/react-router";
import { Target } from "lucide-react";
import { useState } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from "recharts";
import { toast } from "sonner";

import { Disclaimer, PageHeader } from "@/components/app-shell";
import { RatingScale } from "@/components/fields";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { COMPETENCIES, type Assessment } from "@/lib/swbcs-data";
import { useSwbcs } from "@/lib/swbcs-store";

const TITLE = "Behavioral Competency Self-Assessment — SWBCS";
const DESCRIPTION =
  "Rate eight study-related soft skills, compare with your last self-assessment and pick an area to work on.";

export const Route = createFileRoute("/_student/competency")({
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
  component: CompetencyPage,
});

const chartConfig = {
  current: { label: "Now", color: "var(--chart-1)" },
  previous: { label: "Last saved", color: "var(--chart-2)" },
} satisfies ChartConfig;

function CompetencyPage() {
  const { assessment, previousAssessment, saveAssessment } = useSwbcs();
  const [draft, setDraft] = useState<Assessment>(assessment);
  const changed = COMPETENCIES.some((c) => draft[c.key] !== assessment[c.key]);

  // While editing, compare against the saved ratings; otherwise against the assessment before it.
  const baseline = changed ? assessment : previousAssessment;
  const chartData = COMPETENCIES.map((c) => ({
    name: c.short,
    current: draft[c.key],
    previous: baseline[c.key],
  }));
  const focus = COMPETENCIES.toSorted((a, b) => draft[a.key] - draft[b.key]).slice(0, 2);

  return (
    <>
      <PageHeader
        title="Behavioral Competency"
        description="A self-assessment of the soft skills that shape how you study. Rate each statement from 1 (rarely true) to 5 (almost always true)."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="rounded-xl border bg-card p-5 sm:p-6">
          <h2 className="font-semibold">Self-assessment</h2>
          <ul className="mt-4 space-y-6">
            {COMPETENCIES.map((c) => (
              <li key={c.key}>
                <p className="text-sm font-semibold">{c.label}</p>
                <p className="mb-2.5 text-sm text-muted-foreground">{c.prompt}</p>
                <RatingScale
                  label={c.label}
                  value={draft[c.key]}
                  onChange={(value) => setDraft((d) => ({ ...d, [c.key]: value }))}
                  low="Rarely true"
                  high="Almost always"
                />
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
            <Button variant="outline" disabled={!changed} onClick={() => setDraft(assessment)}>
              Reset changes
            </Button>
            <Button
              onClick={() => {
                saveAssessment(draft);
                toast.success("Self-assessment saved");
              }}
            >
              Save self-assessment
            </Button>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-semibold">Your competency profile</h2>
            <p className="text-sm text-muted-foreground">Compared with your last saved ratings.</p>
            <ChartContainer config={chartConfig} className="mx-auto mt-2 aspect-square max-h-80 w-full">
              <RadarChart data={chartData} outerRadius="68%">
                <PolarGrid />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Radar isAnimationActive={false} dataKey="previous" stroke="var(--color-previous)" fill="var(--color-previous)" fillOpacity={0.15} />
                <Radar isAnimationActive={false} dataKey="current" stroke="var(--color-current)" fill="var(--color-current)" fillOpacity={0.3} />
                <ChartLegend content={<ChartLegendContent />} />
              </RadarChart>
            </ChartContainer>
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-semibold">Suggested focus areas</h2>
            <p className="text-sm text-muted-foreground">Your two lowest ratings right now.</p>
            <ul className="mt-3 space-y-3">
              {focus.map((c) => (
                <li
                  key={c.key}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{c.label}</p>
                    <p className="text-xs text-muted-foreground">Rated {draft[c.key]} of 5</p>
                  </div>
                  <Button asChild size="sm" variant="secondary">
                    <Link to="/goals" search={{ competency: c.key }}>
                      <Target className="size-3.5" aria-hidden />
                      Create Goal
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <Disclaimer />
    </>
  );
}
