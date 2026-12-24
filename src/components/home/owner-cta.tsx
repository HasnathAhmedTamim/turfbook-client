import Link from "next/link";
import { Button } from "@/components/ui/button";

export function OwnerCta() {
  return (
    <section id="owners" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
      <div className="rounded-3xl border border-border bg-card px-6 py-10 transition-colors duration-300 hover:border-primary/40 sm:px-10">
        <p className="text-sm font-medium text-primary">Own a turf?</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">
          Fill more slots and keep every booking in one place.
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Put your venue in front of players who are ready to book, and manage
          requests without the usual back-and-forth.
        </p>
        <div className="mt-6">
          <Link href="/register">
            <Button size="lg" className="transition-transform duration-300 hover:-translate-y-0.5">
              Get started
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
