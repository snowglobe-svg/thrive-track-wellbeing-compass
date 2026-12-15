import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} className="text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

/** 1-5 rating, shown as five buttons that behave as one radio group. */
export function RatingScale({
  label,
  value,
  onChange,
  low,
  high,
  invalid = false,
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number) => void;
  low: string;
  high: string;
  invalid?: boolean;
}) {
  return (
    <div>
      <div role="radiogroup" aria-label={label} className="grid max-w-sm grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} out of 5`}
            onClick={() => onChange(n)}
            className={cn(
              "h-11 rounded-lg border text-sm font-semibold transition-colors outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
              value === n
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-accent",
              invalid && value === undefined && "border-destructive",
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex max-w-sm justify-between text-xs text-muted-foreground">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
