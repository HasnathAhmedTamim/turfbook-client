const quotes = [
  {
    quote: "We used to call three places before finding a free pitch. Now we just book and go.",
    name: "Sample player story",
  },
  {
    quote: "Match night feels easier when the slot is already confirmed.",
    name: "Sample team captain story",
  },
  {
    quote: "Players can see the venue and pick a time without waiting on a reply.",
    name: "Sample owner story",
  },
];

export function Testimonials() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
      <h2 className="text-3xl font-semibold sm:text-4xl">Players want less hassle</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Sample stories for the product experience, not live customer reviews.
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {quotes.map((item) => (
          <blockquote
            key={item.name}
            className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
          >
            <p className="text-sm leading-6">“{item.quote}”</p>
            <footer className="mt-4 text-sm text-muted-foreground">{item.name}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
