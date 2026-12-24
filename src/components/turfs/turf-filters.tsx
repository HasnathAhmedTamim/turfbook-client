import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FilterSelect } from "@/components/turfs/filter-select";
import { TurfSearchParams } from "@/lib/turf-query";

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name", label: "Name" },
];

export function TurfFilters({ params }: { params: TurfSearchParams }) {
  return (
    <form
      method="get"
      action="/turfs"
      className="space-y-4 rounded-2xl border border-border bg-card p-5"
    >
      {params.date ? <input type="hidden" name="date" value={params.date} /> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          <FilterSelect
            id="sort"
            name="sort"
            defaultValue={params.sort || "newest"}
            options={sortOptions}
          />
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
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" className="h-10 w-full sm:w-auto">
          Apply filters
        </Button>
        <Link
          href="/turfs"
          className={buttonVariants({
            variant: "outline",
            className: "h-10 w-full sm:w-auto",
          })}
        >
          Clear
        </Link>
      </div>
    </form>
  );
}
