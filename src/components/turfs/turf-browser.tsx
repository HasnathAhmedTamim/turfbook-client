"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { TurfCard } from "@/components/home/turf-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { TurfListResponse, TurfListItem } from "@/lib/api";

type Filters = {
  q: string;
  location: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  date: string;
  page: number;
};

export function TurfBrowser() {
  const searchParams = useSearchParams();
  const initialFilters: Filters = {
    q: searchParams.get("q") ?? "",
    location: searchParams.get("location") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    sort: searchParams.get("sort") || "newest",
    date: searchParams.get("date") ?? "",
    page: Math.max(1, Number(searchParams.get("page") || "1") || 1),
  };
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [turfs, setTurfs] = useState<TurfListItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const firstLoad = useRef(true);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.location) params.set("location", filters.location);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.sort) params.set("sort", filters.sort);
    if (filters.date) params.set("date", filters.date);
    params.set("page", String(filters.page));
    params.set("limit", "9");
    return params.toString();
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/turfs?${queryString}`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Could not load turfs");
        const data = (await response.json()) as TurfListResponse;
        setTurfs(data.turfs);
        setTotal(data.pagination?.total ?? data.turfs.length);
        setTotalPages(data.pagination?.totalPages ?? 1);

        const urlParams = new URLSearchParams();
        if (filters.q) urlParams.set("q", filters.q);
        if (filters.location) urlParams.set("location", filters.location);
        if (filters.minPrice) urlParams.set("minPrice", filters.minPrice);
        if (filters.maxPrice) urlParams.set("maxPrice", filters.maxPrice);
        if (filters.sort) urlParams.set("sort", filters.sort);
        if (filters.date) urlParams.set("date", filters.date);
        if (filters.page > 1) urlParams.set("page", String(filters.page));
        const nextUrl = urlParams.size
          ? `/turfs?${urlParams.toString()}`
          : "/turfs";
        window.history.replaceState(null, "", nextUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load turfs");
      } finally {
        setLoading(false);
        firstLoad.current = false;
      }
    }, firstLoad.current ? 0 : 450);

    return () => window.clearTimeout(timer);
  }, [queryString, filters]);

  function updateFilter(key: keyof Omit<Filters, "page">, value: string) {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  }

  function changePage(page: number) {
    setFilters((current) => ({ ...current, page }));
  }

  function clearFilters() {
    setFilters({
      q: "",
      location: "",
      minPrice: "",
      maxPrice: "",
      sort: "newest",
      date: "",
      page: 1,
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-primary" />
            <p className="text-sm font-medium">Search & filters</p>
          </div>
          {(filters.q || filters.location || filters.minPrice || filters.maxPrice) && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
              Clear
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <Label htmlFor="browser-q">Search</Label>
            <Input
              id="browser-q"
              value={filters.q}
              onChange={(event) => updateFilter("q", event.target.value)}
              placeholder="Turf name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="browser-location">Location</Label>
            <Input
              id="browser-location"
              value={filters.location}
              onChange={(event) => updateFilter("location", event.target.value)}
              placeholder="Area or city"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="browser-sort">Sort</Label>
            <select
              id="browser-sort"
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="browser-min">Min price</Label>
            <Input
              id="browser-min"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(event) => updateFilter("minPrice", event.target.value)}
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="browser-max">Max price</Label>
            <Input
              id="browser-max"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(event) => updateFilter("maxPrice", event.target.value)}
              placeholder="Any"
            />
          </div>
        </div>
      </div>

      {filters.date ? (
        <p className="text-sm text-muted-foreground">
          Showing turfs for {filters.date}. Open a turf to continue with that date.
        </p>
      ) : null}

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {loading ? "Searching turfs..." : `${total} turf${total === 1 ? "" : "s"} found`}
        </p>
      </div>

      {error ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="font-medium">Could not load turfs</p>
          <Button type="button" variant="outline" className="mt-4" onClick={() => changePage(filters.page)}>
            Try again
          </Button>
        </div>
      ) : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : turfs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-medium">No turfs match these filters</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try another location, price range, or keyword.
          </p>
          <Button type="button" variant="outline" className="mt-4" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {turfs.map((turf) => (
            <TurfCard key={turf.id} turf={turf} date={filters.date || undefined} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous page"
            disabled={filters.page <= 1 || loading}
            onClick={() => changePage(filters.page - 1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, index) => {
              const page = index + 1;
              return (
                <Button
                  key={page}
                  type="button"
                  variant={page === filters.page ? "default" : "outline"}
                  size="icon"
                  disabled={loading}
                  onClick={() => changePage(page)}
                >
                  {page}
                </Button>
              );
            })}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next page"
            disabled={filters.page >= totalPages || loading}
            onClick={() => changePage(filters.page + 1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
