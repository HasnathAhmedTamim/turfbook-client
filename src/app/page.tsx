import { Suspense } from "react";
import Link from "next/link";
import { Benefits } from "@/components/home/benefits";
import {
  FeaturedTurfs,
  FeaturedTurfsFallback,
} from "@/components/home/featured-turfs";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { OwnerCta } from "@/components/home/owner-cta";
import { Testimonials } from "@/components/home/testimonials";
import { TurfSearch } from "@/components/home/turf-search";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TurfSearch />
        <section id="turfs" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <div className="mb-8">
            <h2 className="text-3xl font-semibold sm:text-4xl">Featured turfs</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Popular pitches ready for your next match.{" "}
              <Link href="/turfs" className="text-primary hover:underline">
                See all turfs
              </Link>
            </p>
          </div>
          <Suspense fallback={<FeaturedTurfsFallback />}>
            <FeaturedTurfs />
          </Suspense>
        </section>
        <HowItWorks />
        <Benefits />
        <OwnerCta />
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}
