import { Link } from "@tanstack/react-router";
import {
  Activity,
  BookOpen,
  HeartPulse,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Sparkles,
  Target,
} from "lucide-react";
import type { ReactNode } from "react";

import { STUDENT } from "@/lib/swbcs-data";

const NAV = [
  { to: "/dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { to: "/check-in", label: "Well-being Check-in", short: "Check-in", icon: HeartPulse },
  { to: "/workload", label: "Academic Workload", short: "Workload", icon: BookOpen },
  { to: "/competency", label: "Behavioral Competency", short: "Skills", icon: Sparkles },
  { to: "/goals", label: "Development Goals", short: "Goals", icon: Target },
  { to: "/resources", label: "Support Resources", short: "Support", icon: LifeBuoy },
] as const;

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Activity className="size-5" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-bold tracking-tight">SWBCS</span>
        <span className="block text-[11px] text-muted-foreground">Student support</span>
      </span>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden border-r bg-sidebar lg:flex lg:flex-col">
        <div className="px-5 py-5">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              activeProps={{ className: "bg-accent text-accent-foreground" }}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t p-4">
          <p className="truncate text-sm font-semibold">{STUDENT.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {STUDENT.program} · {STUDENT.batch}
          </p>
          <Link
            to="/"
            className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 lg:hidden">
          <Logo />
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Link>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          {children}
        </main>
      </div>

      <nav
        aria-label="Main mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t bg-card lg:hidden"
      >
        {NAV.map(({ to, short, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-medium text-muted-foreground"
            activeProps={{ className: "text-primary" }}
          >
            <Icon className="size-5" aria-hidden />
            {short}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Disclaimer() {
  return (
    <p className="mt-8 rounded-lg border border-dashed bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
      SWBCS is an educational support tool. It does not diagnose, predict or label any health
      condition and does not replace professional psychological or medical services.
    </p>
  );
}
