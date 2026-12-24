import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, Clock, ImageOff, MapPin, UserRound } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { TurfBookingModal } from "@/components/bookings/turf-booking-modal";
import { getTurfById, TurfListItem } from "@/lib/api";
import { firstParam } from "@/lib/turf-query";

type TurfDetailsPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function formatHour(hour: number) {
  if (hour === 24) return "12:00 AM";
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
}

async function loadTurf(id: string): Promise<
  { ok: true; turf: TurfListItem | null } | { ok: false }
> {
  try {
    const data = await getTurfById(id);
    return { ok: true, turf: data?.turf ?? null };
  } catch {
    return { ok: false };
  }
}

async function TurfDetails({
  params,
  searchParams,
}: TurfDetailsPageProps) {
  const { id } = await params;
  const date = firstParam((await searchParams).date);
  const result = await loadTurf(id);

  if (!result.ok) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Could not load this turf</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Please go back and try another venue.
        </p>
        <div className="mt-4">
          <Link href="/turfs" className="text-sm text-primary hover:underline">
            Back to turfs
          </Link>
        </div>
      </div>
    );
  }

  if (!result.turf) {
    notFound();
  }

  const turf = result.turf;

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-card">
      {turf.imageUrl ? (
        // Remote venue photos can come from any owner-provided URL.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={turf.imageUrl} alt={turf.name} className="h-64 w-full object-cover sm:h-80" />
      ) : (
        <div className="flex h-36 flex-col items-center justify-center gap-2 bg-gradient-to-br from-secondary to-primary/10 text-muted-foreground sm:h-44">
          <ImageOff className="size-7" />
          <p className="text-xs">Photo coming soon</p>
        </div>
      )}
      <div className="space-y-5 p-6 sm:p-8">
        <div>
          <h1 className="text-3xl font-semibold">{turf.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {turf.location}
          </p>
        </div>
        <p className="text-muted-foreground">{turf.description}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: Banknote,
              label: "Price",
              value: `৳${turf.pricePerHour} / hour`,
              accent: true,
            },
            {
              icon: Clock,
              label: "Open hours",
              value:
                turf.openHour === 0 && turf.closeHour === 24
                  ? "Open 24 hours"
                  : `${formatHour(turf.openHour)} – ${formatHour(turf.closeHour)}`,
              accent: false,
            },
            {
              icon: UserRound,
              label: "Hosted by",
              value: turf.owner?.name ?? "Turf owner",
              accent: false,
            },
          ].map(({ icon: Icon, label, value, accent }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-2xl border border-border bg-secondary p-4 transition-colors hover:border-primary/40"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`mt-0.5 truncate font-medium ${accent ? "text-primary" : ""}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
        <TurfBookingModal
          turfId={turf.id}
          pricePerHour={turf.pricePerHour}
          initialDate={date}
        />
        <div className="flex flex-wrap gap-3">
          <Link href="/turfs">
            <Button variant="outline">Back to turfs</Button>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function TurfDetailsPage(props: TurfDetailsPageProps) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <Suspense
          fallback={<div className="h-96 animate-pulse rounded-3xl border border-border bg-card" />}
        >
          <TurfDetails {...props} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
