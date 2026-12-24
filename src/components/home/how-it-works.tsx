const steps = [
  {
    title: "Choose a turf",
    text: "Browse nearby pitches and pick the one that fits your game.",
  },
  {
    title: "Pick your time",
    text: "Select a date and hour that works for you and your team.",
  },
  {
    title: "Show up and play",
    text: "Confirm your booking, arrive on time, and enjoy the match.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
      <h2 className="text-3xl font-semibold sm:text-4xl">Book in three easy steps</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        No phone calls. No guessing. Just pick a turf and get on the pitch.
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
          >
            <p className="text-sm font-medium text-primary">0{index + 1}</p>
            <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
