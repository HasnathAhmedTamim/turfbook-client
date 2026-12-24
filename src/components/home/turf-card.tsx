import { MapPin } from "lucide-react";
import { TurfListItem } from "@/lib/api";

export function TurfCard({ turf }: { turf: TurfListItem }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
      <div className="flex h-40 items-end bg-secondary p-4">
        <p className="text-sm text-muted-foreground">
          {turf.imageUrl ? "Venue photo available" : "Photo coming soon"}
        </p>
      </div>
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
  );
}
