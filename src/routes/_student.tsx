import { Outlet, createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";

export const Route = createFileRoute("/_student")({
  component: StudentLayout,
});

function StudentLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
