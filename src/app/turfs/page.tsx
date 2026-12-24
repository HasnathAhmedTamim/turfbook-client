import { Suspense } from "react";
import Link from "next/link";
import { TurfCard } from "@/components/home/turf-card";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { TurfFilters } from "@/components/turfs/turf-filters";
import { getTurfs, TurfListResponse } from "@/lib/api";
import { buildTurfQuery, firstParam, TurfSearchParams } from "@/lib/turf-query";

type TurfsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParams(
  raw: Record<string, string | string[] | undefined>
): TurfSearchParams {
  return {
    q: firstParam(raw.q),
    location: firstParam(raw.location),
    minPrice: firstParam(raw.minPrice),
    maxPrice: firstParam(raw.maxPrice),
    sort: firstParam(raw.sort) || "newest",
    page: firstParam(raw.page) || "1",
    date: firstParam(raw.date),
  };
}

async function loadTurfs(params: TurfSearchParams): Promise<
  { ok: true; data: TurfListResponse } | { ok: false }
> {
  try {
    const data = await getTurfs({
      q: params.q,
      location: params.location,
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      sort: params.sort,
      page: params.page,
      limit: "9",
    });
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}

async function TurfResults({
  searchParams,
}: {
  searchParams: TurfsPageProps["searchParams"];
}) {
  const params = readParams(await searchParams);
  const result = await loadTurfs(params);

  if (!result.ok) {
    return (
      <div className="space-y-6">
        <TurfFilters params={params} />
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="font-medium">Could not load turfs</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Check the filters and try again in a moment.
          </p>
        </div>
      </div>
    );
  }

  const pagination = result.data.pagination ?? {
    page: 1,
    limit: 9,
    total: result.data.turfs.length,
    totalPages: 1,
  };
  const hasFilters = Boolean(
    params.q || params.location || params.minPrice || params.maxPrice
  );

  return (
    <div className="space-y-6">
      <TurfFilters params={params} />
      {params.date ? (
        <p className="text-sm text-muted-foreground">
          Showing turfs for {params.date}. Open a turf to continue with that date.
        </p>
      ) : null}
      {result.data.turfs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-medium">
            {pagination.total === 0 && !hasFilters
              ? "No turfs are listed yet"
              : "No turfs match these filters"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try another location, price range, or keyword.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.data.turfs.map((turf) => (
            <TurfCard key={turf.id} turf={turf} date={params.date} />
          ))}
        </div>
      )}
      {pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between gap-4">
          {pagination.page > 1 ? (
            <Link
              href={`/turfs?${buildTurfQuery({ ...params, page: String(pagination.page - 1) }).toString()}`}
              className="text-sm text-primary hover:underline"
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          {pagination.page < pagination.totalPages ? (
            <Link
              href={`/turfs?${buildTurfQuery({ ...params, page: String(pagination.page + 1) }).toString()}`}
              className="text-sm text-primary hover:underline"
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </div>
      ) : null}
    </div>
  );
}

function TurfResultsFallback() {
  return (
    <div className="space-y-6">
      <div className="h-48 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-2xl border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export default function TurfsPage({ searchParams }: TurfsPageProps) {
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
        <Suspense fallback={<TurfResultsFallback />}>
          <TurfResults searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
