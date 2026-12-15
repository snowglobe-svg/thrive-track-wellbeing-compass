import { Link, createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Disclaimer, PageHeader } from "@/components/app-shell";
import { SharingCard } from "@/components/share-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RESOURCES } from "@/lib/swbcs-data";
import { NEEDS, suggestedNeeds, workloadSummary } from "@/lib/swbcs-logic";
import { useSwbcs } from "@/lib/swbcs-store";
import { cn } from "@/lib/utils";

const TITLE = "Support Resources — SWBCS";
const DESCRIPTION =
  "Find campus guides, workshops, advising and support services matched to what you need help with right now.";

export const Route = createFileRoute("/_student/resources")({
  validateSearch: z.object({ need: z.string().optional() }),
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
  component: ResourcesPage,
});

const chip =
  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-accent";

function ResourcesPage() {
  const { checkIns, tasks } = useSwbcs();
  const { need } = Route.useSearch();
  const selected = NEEDS.find((n) => n.key === need);
  const suggested = suggestedNeeds(checkIns.at(-1), workloadSummary(tasks).level);
  const list = selected ? RESOURCES.filter((r) => r.needs.includes(selected.key)) : RESOURCES;

  return (
    <>
      <PageHeader
        title="Support Resources"
        description="Pick what you need help with to see the campus resources that fit."
      />

      <section aria-label="What do you need help with?" className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">What do you need help with?</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/resources"
            search={{}}
            className={cn(chip, !selected && "border-primary bg-primary text-primary-foreground hover:bg-primary")}
          >
            Everything
          </Link>
          {NEEDS.map((n) => {
            const active = selected?.key === n.key;
            return (
              <Link
                key={n.key}
                to="/resources"
                search={{ need: n.key }}
                className={cn(chip, active && "border-primary bg-primary text-primary-foreground hover:bg-primary")}
              >
                {n.label}
                {suggested.includes(n.key) ? (
                  <Sparkles className="ml-1.5 inline size-3.5" aria-label="Suggested for you" />
                ) : null}
              </Link>
            );
          })}
        </div>
        {suggested.length > 0 ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5" aria-hidden />
            Suggested from your latest check-in and current workload.
          </p>
        ) : null}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-label="Resources">
          <p className="mb-3 text-sm text-muted-foreground">
            {list.length} resource{list.length === 1 ? "" : "s"}
            {selected ? ` for “${selected.label}”` : ""}
          </p>
          <ul className="space-y-4">
            {list.map((r) => (
              <li key={r.id} className="rounded-xl border bg-card p-5">
                <Badge variant="secondary">{r.type}</Badge>
                <h3 className="mt-2 font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">{r.detail}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => toast.info(`${r.action}: not connected in this prototype`)}
                >
                  {r.action}
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <SharingCard />
          <div className="rounded-xl border bg-card p-5">
            <h2 className="font-semibold">Need to talk to someone today?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              If things feel urgent, contact the campus student support service directly or speak
              to a lecturer you trust. You do not have to wait for a check-in.
            </p>
          </div>
        </aside>
      </div>

      <Disclaimer />
    </>
  );
}
