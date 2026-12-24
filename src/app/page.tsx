import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getHealth } from "@/lib/api";

async function HealthStatus() {
  let healthMessage = "API is not reachable";
  let databaseStatus = "unknown";

  try {
    const health = await getHealth();
    healthMessage = health.message;
    databaseStatus = health.database;
  } catch {
    healthMessage = "Start the backend on port 5000 to connect.";
  }

  return (
    <div className="rounded-xl border bg-card p-4 text-sm">
      <p>
        <span className="font-medium">API:</span> {healthMessage}
      </p>
      <p>
        <span className="font-medium">Database:</span> {databaseStatus}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-medium text-muted-foreground">TurfBook</p>
      <h1 className="text-4xl font-semibold tracking-tight">
        Book a turf. Play on time.
      </h1>
      <p className="max-w-xl text-lg text-muted-foreground">
        Players can browse turfs and book hourly slots. Owners manage listings
        and bookings. Admins oversee the whole platform.
      </p>
      <Suspense
        fallback={
          <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            Checking API connection...
          </div>
        }
      >
        <HealthStatus />
      </Suspense>
      <div className="flex flex-wrap gap-3">
        <Button type="button">Browse turfs</Button>
        <Link
          href="/login"
          className="inline-flex h-8 items-center justify-center rounded-lg border px-3 text-sm"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="inline-flex h-8 items-center justify-center rounded-lg border px-3 text-sm"
        >
          Register
        </Link>
      </div>
    </main>
  );
}
