import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TurfSearchParams } from "@/lib/turf-query";

const selectClassName =
  "h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function TurfFilters({ params }: { params: TurfSearchParams }) {
  return (
    <form
      method="get"
      action="/turfs"
      className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {params.date ? <input type="hidden" name="date" value={params.date} /> : null}
      <div className="space-y-2">
        <Label htmlFor="q">Search</Label>
        <Input id="q" name="q" defaultValue={params.q} placeholder="Turf name or keyword" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          defaultValue={params.location}
          placeholder="Area or city"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="sort">Sort</Label>
        <select id="sort" name="sort" defaultValue={params.sort || "newest"} className={selectClassName}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="minPrice">Min price</Label>
        <Input
          id="minPrice"
          name="minPrice"
          type="number"
          min="0"
          step="1"
          defaultValue={params.minPrice}
          placeholder="0"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="maxPrice">Max price</Label>
        <Input
          id="maxPrice"
          name="maxPrice"
          type="number"
          min="0"
          step="1"
          defaultValue={params.maxPrice}
          placeholder="Any"
        />
      </div>
      <div className="flex items-end gap-3">
        <Button type="submit" className="h-10">
          Apply filters
        </Button>
        <Link href="/turfs" className="text-sm text-muted-foreground hover:text-foreground">
          Clear
        </Link>
      </div>
    </form>
  );
}
