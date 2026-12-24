import Link from "next/link";
import { ArrowUpRight, Clock, ImageOff, MapPin } from "lucide-react";
import { TurfListItem } from "@/lib/api";
import { formatHour } from "@/lib/bookings";

export function TurfCard({
  turf,
  date,
}: {
  turf: TurfListItem;
  date?: string;
}) {
  const href = date ? `/turfs/${turf.id}?date=${encodeURIComponent(date)}` : `/turfs/${turf.id}`;
  const hours =
    turf.openHour === 0 && turf.closeHour === 24
      ? "Open 24 hours"
      : `${formatHour(turf.openHour)} – ${formatHour(turf.closeHour)}`;

  return (
    <Link href={href} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-lg group-hover:shadow-primary/5">
        <div className="relative h-44 overflow-hidden bg-secondary">
          {turf.imageUrl ? (
            // Remote venue photos can come from any owner-provided URL.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={turf.imageUrl}
              alt={turf.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageOff className="size-7" />
              <span className="text-xs">Photo coming soon</span>
            </div>
          )}
          <span className="absolute bottom-3 left-3 rounded-full bg-background/85 px-3 py-1 text-sm font-semibold text-primary backdrop-blur">
            ৳{turf.pricePerHour}
            <span className="text-xs font-normal text-muted-foreground"> /hr</span>
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold leading-snug">{turf.name}</h3>
            <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
          </div>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" />
            <span className="line-clamp-1">{turf.location}</span>
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4 shrink-0" />
            {hours}
          </p>
          <p className="line-clamp-2 text-sm text-muted-foreground">{turf.description}</p>
        </div>
      </article>
    </Link>
  );
}
