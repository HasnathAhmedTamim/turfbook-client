import { TrendingUp } from "lucide-react";

type Point = { date: string; label: string; bookings: number };

/** Bar chart for the last 7 days. Bars grow in on mount. */
export function ActivityChart({
  title = "Booking activity",
  subtitle = "Bookings made in the last 7 days",
  data,
}: {
  title?: string;
  subtitle?: string;
  data: Point[];
}) {
  const max = Math.max(1, ...data.map((item) => item.bookings));
  const total = data.reduce((sum, item) => sum + item.bookings, 0);
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
          <TrendingUp className="size-3.5" />
          {total} total
        </span>
      </div>
      <div className="relative mt-6 flex h-44 items-end gap-2 sm:gap-3">
        {data.map((item, index) => (
          <div key={item.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-xs font-medium tabular-nums">{item.bookings}</span>
            <div
              className="w-full max-w-10 origin-bottom rounded-t-lg bg-primary animate-grow-y"
              style={{
                height: `${item.bookings === 0 ? 6 : Math.max(14, (item.bookings / max) * 100)}%`,
                opacity: item.bookings === 0 ? 0.25 : 1,
                animationDelay: `${index * 70}ms`,
              }}
            />
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
        {total === 0 ? (
          <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-xs text-muted-foreground">
            No bookings made this week yet
          </p>
        ) : null}
      </div>
    </section>
  );
}

/** Donut ring with a big percentage and two small facts underneath. */
export function ProgressRing({
  label,
  percent,
  facts,
}: {
  label: string;
  percent: number;
  facts: Array<{ label: string; value: string | number }>;
}) {
  return (
    <section className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-5">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">{percent}%</p>
      </div>
      <div
        className="mx-auto flex size-32 items-center justify-center rounded-full transition-all duration-700"
        style={{
          background: `conic-gradient(var(--primary) ${percent * 3.6}deg, var(--secondary) 0deg)`,
        }}
        role="img"
        aria-label={`${label}: ${percent}%`}
      >
        <div className="flex size-24 items-center justify-center rounded-full bg-card">
          <TrendingUp className="size-7 text-primary" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-xl bg-secondary p-3">
            <p className="text-[10px] text-muted-foreground">{fact.label}</p>
            <p className="mt-1 font-semibold tabular-nums">{fact.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function percentage(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}
