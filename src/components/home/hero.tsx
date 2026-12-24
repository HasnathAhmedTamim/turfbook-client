import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative isolate min-h-[68vh] overflow-hidden">
      <Image
        src="/images/hero-turf.jpg"
        alt="Football turf under lights"
        fill
        priority
        className="object-cover transition-transform duration-700 hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" />
      <div className="relative mx-auto flex min-h-[68vh] w-full max-w-6xl flex-col justify-center px-4 py-16 sm:px-6">
        <p className="text-sm font-medium uppercase tracking-[0.22em] text-primary">
          Play more. Wait less.
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-6xl">
          Your next match starts here.
        </h1>
        <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
          Find a nearby turf, choose a time that suits your team, and lock in the
          pitch before someone else does.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/#turfs">
            <Button size="lg" className="transition-transform duration-300 hover:-translate-y-0.5">
              Find a turf
            </Button>
          </Link>
          <Link href="/register">
            <Button
              size="lg"
              variant="outline"
              className="transition-transform duration-300 hover:-translate-y-0.5"
            >
              Join TurfBook
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
