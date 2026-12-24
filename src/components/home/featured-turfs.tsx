import { getFeaturedTurfs, TurfListItem } from "@/lib/api";
import { TurfCard } from "./turf-card";

async function loadFeaturedTurfs(): Promise<
  { ok: true; turfs: TurfListItem[] } | { ok: false }
> {
  try {
    const data = await getFeaturedTurfs();
    return { ok: true, turfs: data.turfs };
  } catch {
    return { ok: false };
  }
}

export async function FeaturedTurfs() {
  const result = await loadFeaturedTurfs();

  if (!result.ok) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Could not load turfs</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Please refresh the page and try again in a moment.
        </p>
      </div>
    );
  }

  if (result.turfs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
        <p className="font-medium">New turfs are coming soon</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Check back shortly to find a pitch near you.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {result.turfs.map((turf) => (
        <TurfCard key={turf.id} turf={turf} />
      ))}
    </div>
  );
}

export function FeaturedTurfsFallback() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-2xl border border-border bg-card"
        />
      ))}
    </div>
  );
}
