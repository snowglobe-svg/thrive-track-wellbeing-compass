import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, HeartPulse, LifeBuoy, Lock, Target } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Logo } from "@/components/app-shell";
import { FieldError, NativeSelect } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TITLE = "Sign in — SWBCS Student Well-being & Competency Support";
const DESCRIPTION =
  "Sign in to check in on your study week, track assignments, grow your soft skills and find campus support.";

export const Route = createFileRoute("/")({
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
  component: Login,
});

const HIGHLIGHTS = [
  { icon: HeartPulse, text: "A two-minute weekly check-in on workload, stress and sleep" },
  { icon: BookOpen, text: "All assignments, deadlines and effort estimates in one list" },
  { icon: Target, text: "Soft-skill self-assessments and goals you can track" },
  { icon: LifeBuoy, text: "Campus support matched to what you need right now" },
];

function Login() {
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
  const [errors, setErrors] = useState<{ id?: string; password?: string; role?: string }>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!id.trim()) next.id = "Enter your student ID or campus email.";
    if (!password) next.password = "Enter your password.";
    if (role !== "Student") next.role = "This prototype covers the student view only.";
    setErrors(next);
    if (Object.keys(next).length === 0) void navigate({ to: "/dashboard" });
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <p className="text-sm font-semibold tracking-wide uppercase opacity-80">
          Student Well-being & Behavioral Competency Support System
        </p>
        <div>
          <h2 className="max-w-md text-4xl leading-tight font-bold tracking-tight">
            Your study life, in one calm place.
          </h2>
          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <Icon className="mt-0.5 size-4 shrink-0 opacity-80" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-xs opacity-80">
          <Lock className="size-3.5" aria-hidden />
          Private by default. You decide what an advisor can see.
        </p>
      </section>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <Logo />
          <h1 className="mt-8 text-2xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Use your campus account to continue.
          </p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-id">Student ID or campus email</Label>
              <Input
                id="login-id"
                value={id}
                onChange={(e) => setId(e.target.value)}
                autoComplete="username"
                placeholder="2702345678"
                aria-invalid={errors.id !== undefined}
                aria-describedby="login-id-error"
              />
              <FieldError id="login-id-error" message={errors.id} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-invalid={errors.password !== undefined}
                aria-describedby="login-password-error"
              />
              <FieldError id="login-password-error" message={errors.password} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-role">Sign in as</Label>
              <NativeSelect
                id="login-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                aria-invalid={errors.role !== undefined}
                aria-describedby="login-role-error"
              >
                <option>Student</option>
                <option>Academic Advisor</option>
                <option>Student Support Administrator</option>
              </NativeSelect>
              <FieldError id="login-role-error" message={errors.role} />
            </div>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-6 rounded-lg border border-dashed bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
            Prototype: any ID and password will sign you in as a sample student.
          </p>
        </div>
      </main>
    </div>
  );
}
