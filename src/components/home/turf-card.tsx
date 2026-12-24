import Link from "next/link";
import { MapPin } from "lucide-react";
import { TurfListItem } from "@/lib/api";

export function TurfCard({
  turf,
  date,
}: {
  turf: TurfListItem;
  date?: string;
}) {
  const href = date ? `/turfs/${turf.id}?date=${encodeURIComponent(date)}` : `/turfs/${turf.id}`;

  return (
    <Link href={href} className="block">
      <article className="overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
        {turf.imageUrl ? (
          // Remote venue photos can come from any owner-provided URL.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={turf.imageUrl} alt="" className="h-40 w-full object-cover" />
        ) : (
          <div className="flex h-40 items-end bg-secondary p-4">
            <p className="text-sm text-muted-foreground">Photo coming soon</p>
          </div>
        )}
        <div className="space-y-3 p-5">
          <h3 className="text-lg font-semibold">{turf.name}</h3>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {turf.location}
          </p>
          <p className="line-clamp-2 text-sm text-muted-foreground">{turf.description}</p>
          <p className="text-sm font-medium text-primary">৳{turf.pricePerHour} / hour</p>
        </div>
      </article>
    </Link>
  );
}
