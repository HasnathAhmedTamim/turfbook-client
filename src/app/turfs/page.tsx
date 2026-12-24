import { TurfBrowser } from "@/components/turfs/turf-browser";
import { Suspense } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
export default function TurfsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold sm:text-4xl">Find a turf</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Search by location, compare prices, and open a venue for more details.
          </p>
        </div>
        <Suspense
          fallback={
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
              ))}
            </div>
          }
        >
          <TurfBrowser />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
