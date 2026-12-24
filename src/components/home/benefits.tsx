import { CalendarCheck, MapPinned, Wallet } from "lucide-react";

const benefits = [
  {
    icon: MapPinned,
    title: "Turfs near you",
    text: "See available venues in one place and choose the pitch that fits your plan.",
  },
  {
    icon: CalendarCheck,
    title: "Clear time slots",
    text: "Know when a turf is free, so your team can plan the match with confidence.",
  },
  {
    icon: Wallet,
    title: "Easy checkout",
    text: "Reserve your slot online and keep every booking detail in one place.",
  },
];

export function Benefits() {
  return (
    <section className="bg-secondary">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-semibold sm:text-4xl">Made for match day</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Everything you need to find a turf, book a slot, and get your team together.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
            >
              <benefit.icon className="size-6 text-primary" />
              <h3 className="mt-4 text-xl font-semibold">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{benefit.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
